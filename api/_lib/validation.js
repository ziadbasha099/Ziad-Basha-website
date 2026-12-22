'use strict';

const {
  FILE_FIELD_KEYS,
  SITE_TYPES,
  SITE_STYLES,
  MIN_PAGES,
  MAX_PAGES,
  TEXT_LIMITS,
  LIMITS,
} = require('./constants');
const { invalidPayload } = require('./errors');
const { getExtension, isAllowedExtension } = require('./fileSignatures');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d\s()-]{5,30}$/;
// Control chars (keeps \t \n \r) and bidi-override characters used in "Trojan Source" tricks.
// eslint-disable-next-line no-control-regex
const UNSAFE_CHARS_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E]/g;
const PATH_CHARS_PATTERN = /[\\/:*?"<>|]/g;
const FALLBACK_FILE_LABEL = 'file';

/**
 * @param {unknown} value Any value.
 * @returns {boolean} True for a non-null, non-array object.
 */
function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Normalises and bounds a text value. Rejects (never truncates) oversized input.
 * @param {unknown} value Raw value.
 * @param {{label: string, maxLength: number, required?: boolean, multiline?: boolean}} rules Constraints.
 * @returns {string} Clean text ("" when optional and empty).
 * @throws {HttpError} 400 on wrong type, empty required value or excess length.
 */
function sanitizeText(value, { label, maxLength, required = true, multiline = false }) {
  if (value === undefined || value === null || value === '') {
    if (required) throw invalidPayload(`${label} is required`);
    return '';
  }
  if (typeof value !== 'string') throw invalidPayload(`${label} must be text`);
  let cleaned = value.normalize('NFC').replace(UNSAFE_CHARS_PATTERN, '');
  if (!multiline) cleaned = cleaned.replace(/\s+/g, ' ');
  cleaned = cleaned.trim();
  if (required && cleaned === '') throw invalidPayload(`${label} is required`);
  if (cleaned.length > maxLength) throw invalidPayload(`${label} is too long`);
  return cleaned;
}

/**
 * Bot signals: a filled honeypot or an implausibly fast submission.
 * @param {Record<string, unknown>} body Request body.
 * @param {number} nowMs Current time (ms since epoch).
 * @throws {HttpError} 400 when the request looks automated.
 */
function assertHumanSignals(body, nowMs) {
  if (typeof body.honeypot === 'string' && body.honeypot.trim() !== '') {
    throw invalidPayload('Request rejected');
  }
  const startedAt = body.startedAt;
  const isNumber = Number.isFinite(startedAt);
  const elapsedMs = nowMs - startedAt;
  const isPlausible = isNumber
    && elapsedMs >= LIMITS.MIN_FILL_TIME_MS
    && elapsedMs <= LIMITS.MAX_FORM_AGE_MS + LIMITS.CLOCK_SKEW_TOLERANCE_MS;
  if (!isPlausible) throw invalidPayload('Request rejected');
}

/**
 * @param {unknown} rawFields The "fields" object of the body.
 * @returns {object} Clean, bounded text fields.
 * @throws {HttpError} 400 on any invalid field.
 */
function validateFields(rawFields) {
  if (!isPlainObject(rawFields)) throw invalidPayload('fields must be an object');
  const ownerEmail = sanitizeText(rawFields.ownerEmail, { label: 'Email', maxLength: TEXT_LIMITS.ownerEmail });
  if (!EMAIL_PATTERN.test(ownerEmail)) throw invalidPayload('Email is invalid');
  const ownerPhone = sanitizeText(rawFields.ownerPhone, { label: 'Phone', maxLength: TEXT_LIMITS.ownerPhone, required: false });
  if (ownerPhone && !PHONE_PATTERN.test(ownerPhone)) throw invalidPayload('Phone is invalid');

  return {
    ownerName: sanitizeText(rawFields.ownerName, { label: 'Name', maxLength: TEXT_LIMITS.ownerName }),
    ownerEmail,
    ownerPhone,
    projectName: sanitizeText(rawFields.projectName, { label: 'Project name', maxLength: TEXT_LIMITS.projectName }),
    siteType: validateChoice(rawFields.siteType, SITE_TYPES, 'Site type'),
    siteStyle: validateChoice(rawFields.siteStyle, SITE_STYLES, 'Site style'),
    pagesCount: validatePagesCount(rawFields.pagesCount),
    otherDetails: sanitizeText(rawFields.otherDetails, {
      label: 'Details', maxLength: TEXT_LIMITS.otherDetails, required: false, multiline: true,
    }),
  };
}

/**
 * @param {unknown} value Submitted choice.
 * @param {ReadonlyArray<string>} allowedValues Allow-list.
 * @param {string} label Field label for the error.
 * @returns {string} The accepted value.
 */
function validateChoice(value, allowedValues, label) {
  if (typeof value !== 'string' || !allowedValues.includes(value)) {
    throw invalidPayload(`${label} is invalid`);
  }
  return value;
}

/**
 * @param {unknown} value Submitted page count (number or numeric string).
 * @returns {number} Integer within [MIN_PAGES, MAX_PAGES].
 */
function validatePagesCount(value) {
  const pagesCount = Number(value);
  if (!Number.isInteger(pagesCount) || pagesCount < MIN_PAGES || pagesCount > MAX_PAGES) {
    throw invalidPayload('Pages count is invalid');
  }
  return pagesCount;
}

/**
 * Makes a client file name safe for storing as plain metadata.
 * @param {string} rawName Untrusted file name.
 * @returns {string} Clean name (never used to build a storage path).
 */
function sanitizeFileName(rawName) {
  const cleaned = rawName.replace(UNSAFE_CHARS_PATTERN, '').replace(PATH_CHARS_PATTERN, '_').trim();
  return cleaned.slice(0, TEXT_LIMITS.fileName) || FALLBACK_FILE_LABEL;
}

/**
 * @param {unknown} rawFiles The "files" array of the body.
 * @returns {Array<{fieldKey: string, originalName: string, extension: string, sizeBytes: number}>}
 * @throws {HttpError} 400 on unknown slot, duplicate slot, bad type or size.
 */
function validateFileDescriptors(rawFiles = []) {
  if (!Array.isArray(rawFiles)) throw invalidPayload('files must be a list');
  if (rawFiles.length > FILE_FIELD_KEYS.length) throw invalidPayload('Too many files');

  const seenKeys = new Set();
  let totalBytes = 0;
  const descriptors = rawFiles.map((rawFile) => {
    const descriptor = validateSingleFile(rawFile);
    if (seenKeys.has(descriptor.fieldKey)) throw invalidPayload('Duplicate file slot');
    seenKeys.add(descriptor.fieldKey);
    totalBytes += descriptor.sizeBytes;
    return descriptor;
  });
  if (totalBytes > LIMITS.MAX_TOTAL_BYTES) throw invalidPayload('Files are too large in total');
  return descriptors;
}

/**
 * @param {unknown} rawFile One entry of "files".
 * @returns {{fieldKey: string, originalName: string, extension: string, sizeBytes: number}}
 */
function validateSingleFile(rawFile) {
  if (!isPlainObject(rawFile)) throw invalidPayload('Invalid file entry');
  if (!FILE_FIELD_KEYS.includes(rawFile.fieldKey)) throw invalidPayload('Unknown file slot');
  if (typeof rawFile.name !== 'string' || rawFile.name === '') throw invalidPayload('File name is required');
  const extension = getExtension(rawFile.name);
  if (!isAllowedExtension(extension)) throw invalidPayload('File type is not allowed');
  const sizeBytes = rawFile.size;
  const isValidSize = Number.isInteger(sizeBytes) && sizeBytes > 0 && sizeBytes <= LIMITS.MAX_FILE_BYTES;
  if (!isValidSize) throw invalidPayload('File size is invalid or too large');
  return {
    fieldKey: rawFile.fieldKey,
    originalName: sanitizeFileName(rawFile.name),
    extension,
    sizeBytes,
  };
}

/**
 * @param {unknown} rawKeys The "noFileFields" array (checkbox "none" per slot).
 * @returns {string[]} Unique, valid slot keys.
 */
function validateNoFileFields(rawKeys = []) {
  if (!Array.isArray(rawKeys)) throw invalidPayload('noFileFields must be a list');
  const uniqueKeys = [...new Set(rawKeys)];
  if (!uniqueKeys.every((key) => FILE_FIELD_KEYS.includes(key))) throw invalidPayload('Unknown file slot');
  return uniqueKeys;
}

/**
 * @param {unknown} token Cloudflare Turnstile response token.
 * @param {boolean} isRequired False when the captcha is switched off (no secret key configured).
 * @returns {string} Token.
 */
function validateTurnstileToken(token, isRequired) {
  if (!isRequired) return '';
  if (typeof token !== 'string' || token === '' || token.length > TEXT_LIMITS.turnstileToken) {
    throw invalidPayload('Captcha token is missing');
  }
  return token;
}

/**
 * Validates the whole /api/submit body.
 * @param {unknown} body Parsed JSON body.
 * @param {number} nowMs Current time in ms (injectable for tests).
 * @param {{isCaptchaRequired?: boolean}} [options] Captcha is required unless switched off.
 * @returns {{fields: object, files: Array<object>, noFileFields: string[], turnstileToken: string}}
 * @throws {HttpError} 400 describing the first problem found.
 */
function validateSubmissionPayload(body, nowMs, { isCaptchaRequired = true } = {}) {
  if (!isPlainObject(body)) throw invalidPayload('Body must be an object');
  assertHumanSignals(body, nowMs);
  return {
    fields: validateFields(body.fields),
    files: validateFileDescriptors(body.files),
    noFileFields: validateNoFileFields(body.noFileFields),
    turnstileToken: validateTurnstileToken(body.turnstileToken, isCaptchaRequired),
  };
}

module.exports = {
  validateSubmissionPayload,
  sanitizeText,
  sanitizeFileName,
  isPlainObject,
};
