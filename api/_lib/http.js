'use strict';

const { ERROR_CODES } = require('./constants');
const { HttpError, invalidPayload } = require('./errors');

const HTTP_STATUS = Object.freeze({ INTERNAL_ERROR: 500 });
const UNKNOWN_IP = 'unknown';

/**
 * Writes a JSON response that must never be cached.
 * @param {import('node:http').ServerResponse} res Response.
 * @param {number} statusCode HTTP status.
 * @param {object} body JSON-serialisable body.
 * @returns {void}
 */
function sendJson(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

/**
 * @param {import('node:http').IncomingMessage} req Request.
 * @param {string} allowedMethod e.g. "POST".
 * @throws {HttpError} 405 for any other method.
 */
function assertMethod(req, allowedMethod) {
  if (req.method !== allowedMethod) {
    throw new HttpError(405, ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed');
  }
}

/**
 * Rejects browsers calling from another site (cheap CSRF / hot-linking guard).
 * Note: non-browser clients can forge Origin; Turnstile is the real bot check.
 * @param {import('node:http').IncomingMessage} req Request.
 * @param {string[]} allowedOrigins Exact allowed origins.
 * @throws {HttpError} 403 when the Origin header is missing or not allowed.
 */
function assertAllowedOrigin(req, allowedOrigins) {
  const origin = req.headers.origin;
  if (!origin || !allowedOrigins.includes(origin)) {
    throw new HttpError(403, ERROR_CODES.ORIGIN_NOT_ALLOWED, 'Origin not allowed');
  }
}

/**
 * Best-effort client IP. Vercel overwrites these headers, so they can be trusted there.
 * @param {import('node:http').IncomingMessage} req Request.
 * @returns {string} IP address or "unknown".
 */
function getClientIp(req) {
  const headerValue = req.headers['x-real-ip'] ?? req.headers['x-forwarded-for'];
  const firstValue = Array.isArray(headerValue) ? headerValue[0] : headerValue;
  return firstValue?.split(',')[0].trim() || req.socket?.remoteAddress || UNKNOWN_IP;
}

/**
 * Returns the parsed JSON body (Vercel parses application/json itself).
 * @param {import('node:http').IncomingMessage & { body?: unknown }} req Request.
 * @returns {Record<string, unknown>} Parsed object.
 * @throws {HttpError} 400 when the body is missing or not a JSON object.
 */
function readJsonBody(req) {
  const isJson = String(req.headers['content-type'] ?? '').toLowerCase().startsWith('application/json');
  if (!isJson) throw invalidPayload('Content-Type must be application/json');
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      throw invalidPayload('Body is not valid JSON');
    }
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw invalidPayload('Body must be a JSON object');
  }
  return body;
}

/**
 * Converts any thrown value into a safe response. Internal errors are logged
 * in full but answered with a generic message (no stack, no secrets).
 * @param {import('node:http').ServerResponse} res Response.
 * @param {unknown} error Thrown value.
 * @param {{warn: Function, error: Function}} logger Logger.
 * @returns {void}
 */
function respondWithError(res, error, logger) {
  if (error instanceof HttpError) {
    logger.warn('request rejected', { code: error.code, status: error.statusCode });
    sendJson(res, error.statusCode, { ok: false, code: error.code, message: error.message, ...error.extra });
    return;
  }
  logger.error('unhandled error', { name: error?.name, detail: error?.message });
  sendJson(res, HTTP_STATUS.INTERNAL_ERROR, {
    ok: false,
    code: ERROR_CODES.INTERNAL_ERROR,
    message: 'Something went wrong. Please try again.',
  });
}

module.exports = {
  sendJson,
  assertMethod,
  assertAllowedOrigin,
  getClientIp,
  readJsonBody,
  respondWithError,
};
