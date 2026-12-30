'use strict';

/**
 * constants.js — every tunable number and allow-list for the form API.
 * Keep the values in sync with supabase/migrations/*_form_submissions.sql.
 */

const BYTES_PER_MEGABYTE = 1024 * 1024;
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_HOUR = 3600;
const MILLISECONDS_PER_DAY = 24 * SECONDS_PER_HOUR * MILLISECONDS_PER_SECOND;

const STORAGE_BUCKET = 'project-uploads';

/** Upload slots of the form (one file each). */
const FILE_FIELD_KEYS = Object.freeze(['logo', 'colors', 'videos', 'figma', 'content']);

/** Values posted by the custom select / radio buttons (always Arabic). */
const SITE_TYPES = Object.freeze([
  'تعليمي',
  'متجر إلكتروني',
  'موقع شخصي',
  'مدونة',
  'تطبيق ويب',
  'موقع تعريفي لشركة أو مؤسسة أو مكان',
]);
const SITE_STYLES = Object.freeze(['عادي', '3D']);

const MIN_PAGES = 1;
const MAX_PAGES = 10;

const TEXT_LIMITS = Object.freeze({
  ownerName: 100,
  ownerEmail: 254,
  ownerPhone: 30,
  projectName: 150,
  otherDetails: 2000,
  fileName: 120,
  turnstileToken: 2048,
});

const LIMITS = Object.freeze({
  MAX_FILE_BYTES: 25 * BYTES_PER_MEGABYTE,
  MAX_TOTAL_BYTES: 50 * BYTES_PER_MEGABYTE,
  MIN_FILL_TIME_MS: 3 * MILLISECONDS_PER_SECOND,
  MAX_FORM_AGE_MS: MILLISECONDS_PER_DAY,
  CLOCK_SKEW_TOLERANCE_MS: 60 * MILLISECONDS_PER_SECOND,
  SUBMIT_RATE_LIMIT: 5,
  FINALIZE_RATE_LIMIT: 20,
  RATE_WINDOW_SECONDS: SECONDS_PER_HOUR,
});

const SUBMISSION_STATUS = Object.freeze({
  PENDING_UPLOAD: 'pending_upload',
  RECEIVED: 'received',
  REJECTED: 'rejected',
});

const SCAN_STATUS = Object.freeze({
  PENDING_UPLOAD: 'pending_upload',
  CLEAN: 'clean',
  REJECTED: 'rejected',
  SCAN_PENDING: 'scan_pending',
});

const FINALIZE_TOKEN_BYTES = 32;
const SHA256_HEX_LENGTH = 64;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_TIMEOUT_MS = 5 * MILLISECONDS_PER_SECOND;

const VIRUSTOTAL = Object.freeze({
  BASE_URL: 'https://www.virustotal.com/api/v3',
  REQUEST_TIMEOUT_MS: 20 * MILLISECONDS_PER_SECOND,
  POLL_INTERVAL_MS: 5 * MILLISECONDS_PER_SECOND,
  MAX_POLL_ATTEMPTS: 6,
  MAX_UPLOAD_BYTES: 32 * BYTES_PER_MEGABYTE, // VirusTotal's simple-upload ceiling
  MALICIOUS_VERDICT_THRESHOLD: 1, // engines flagging "malicious"/"suspicious" before we reject
});

/**
 * Storage quota guard. Ratios are fractions of STORAGE_QUOTA_MB (default = Supabase free plan, 1 GB).
 * - At WARN_RATIO the owner gets an e-mail (at most once per cooldown).
 * - Above PURGE_RATIO the FILES of the oldest clients are deleted, only as many as needed,
 *   and never files younger than MIN_RETENTION_DAYS.
 */
const STORAGE_QUOTA = Object.freeze({
  DEFAULT_MB: 1000,
  WARN_RATIO: 0.8,
  PURGE_RATIO: 0.95,
  MIN_RETENTION_DAYS: 14,
  WARNING_COOLDOWN_SECONDS: SECONDS_PER_HOUR * 24,
  FULL_ALERT_COOLDOWN_SECONDS: SECONDS_PER_HOUR * 6,
  PURGE_BATCH_LIMIT: 200,
  REMOVE_CHUNK_SIZE: 100,
  WARNING_ALERT_KEY: 'storage_warning',
  FULL_ALERT_KEY: 'storage_full',
});

/** Public machine-readable error codes (never include internal details). */
const ERROR_CODES = Object.freeze({
  METHOD_NOT_ALLOWED: 'method_not_allowed',
  ORIGIN_NOT_ALLOWED: 'origin_not_allowed',
  RATE_LIMITED: 'rate_limited',
  INVALID_PAYLOAD: 'invalid_payload',
  CAPTCHA_FAILED: 'captcha_failed',
  CAPTCHA_UNAVAILABLE: 'captcha_unavailable',
  NOT_FOUND: 'not_found',
  ALREADY_FINALIZED: 'already_finalized',
  FILE_REJECTED: 'file_rejected',
  STORAGE_FULL: 'storage_full',
  CONTACT_UNAVAILABLE: 'contact_unavailable',
  INTERNAL_ERROR: 'internal_error',
});

module.exports = Object.freeze({
  BYTES_PER_MEGABYTE,
  STORAGE_BUCKET,
  FILE_FIELD_KEYS,
  SITE_TYPES,
  SITE_STYLES,
  MIN_PAGES,
  MAX_PAGES,
  TEXT_LIMITS,
  LIMITS,
  SUBMISSION_STATUS,
  SCAN_STATUS,
  FINALIZE_TOKEN_BYTES,
  SHA256_HEX_LENGTH,
  UUID_PATTERN,
  TURNSTILE_VERIFY_URL,
  TURNSTILE_TIMEOUT_MS,
  VIRUSTOTAL,
  STORAGE_QUOTA,
  ERROR_CODES,
});
