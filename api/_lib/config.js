'use strict';

const { BYTES_PER_MEGABYTE, STORAGE_QUOTA } = require('./constants');
const { ConfigError } = require('./errors');

/** Variables the API cannot run without. */
const REQUIRED_ENV_NAMES = Object.freeze([
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'ALLOWED_ORIGINS',
  'IP_HASH_SALT',
]);

/**
 * Splits a comma separated list, trimming blanks and trailing slashes.
 * @param {string} rawList e.g. "https://a.com, https://b.com/"
 * @returns {string[]}
 */
function parseOrigins(rawList) {
  return rawList
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

/**
 * @param {string | undefined} rawMegabytes STORAGE_QUOTA_MB (optional).
 * @returns {number} Quota in bytes (defaults to the Supabase free plan).
 * @throws {ConfigError} When the value is not a positive number.
 */
function parseQuotaBytes(rawMegabytes) {
  const megabytes = rawMegabytes?.trim() ? Number(rawMegabytes) : STORAGE_QUOTA.DEFAULT_MB;
  if (!Number.isFinite(megabytes) || megabytes <= 0) throw new ConfigError(['STORAGE_QUOTA_MB']);
  return Math.floor(megabytes * BYTES_PER_MEGABYTE);
}

/** Variables for the optional e-mail notification (all three or none). */
const NOTIFICATION_ENV_NAMES = Object.freeze(['SMTP_USER', 'SMTP_APP_PASSWORD', 'NOTIFY_EMAIL']);

/**
 * @param {Record<string, string | undefined>} env Environment.
 * @returns {{smtpUser: string, smtpAppPassword: string, notifyEmail: string} | null}
 *   null when notifications are not configured.
 * @throws {ConfigError} When only some of the variables are set.
 */
function loadNotificationConfig(env) {
  const present = NOTIFICATION_ENV_NAMES.filter((name) => env[name]?.trim());
  if (present.length === 0) return null;
  const missingNames = NOTIFICATION_ENV_NAMES.filter((name) => !present.includes(name));
  if (missingNames.length > 0) throw new ConfigError(missingNames);
  return {
    smtpUser: env.SMTP_USER.trim(),
    // Google shows app passwords in groups of four letters separated by spaces.
    smtpAppPassword: env.SMTP_APP_PASSWORD.replace(/\s+/g, ''),
    notifyEmail: env.NOTIFY_EMAIL.trim(),
  };
}

/**
 * Reads and validates the environment (secrets come from env vars only).
 * @param {Record<string, string | undefined>} [env] Defaults to process.env.
 * @returns {Readonly<object>} Frozen configuration.
 * @throws {ConfigError} When a required variable is missing.
 */
function loadConfig(env = process.env) {
  const missingNames = REQUIRED_ENV_NAMES.filter((name) => !env[name]?.trim());
  if (missingNames.length > 0) throw new ConfigError(missingNames);

  const allowedOrigins = parseOrigins(env.ALLOWED_ORIGINS);
  if (allowedOrigins.length === 0) throw new ConfigError(['ALLOWED_ORIGINS']);

  return Object.freeze({
    supabaseProjectRef: new URL(env.SUPABASE_URL.trim()).hostname.split('.')[0],
    submissionsTableId: env.SUPABASE_SUBMISSIONS_TABLE_ID?.trim() || null, // optional, for direct dashboard links
    notification: loadNotificationConfig(env),
    storageQuotaBytes: parseQuotaBytes(env.STORAGE_QUOTA_MB),
    supabaseUrl: env.SUPABASE_URL.trim(),
    supabaseServiceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY.trim(),
    turnstileSecretKey: env.TURNSTILE_SECRET_KEY?.trim() || null, // optional: no key = captcha disabled
    virusTotalApiKey: env.VIRUSTOTAL_API_KEY?.trim() || null, // optional
    allowedOrigins,
    allowedHostnames: allowedOrigins.map((origin) => new URL(origin).hostname),
    ipHashSalt: env.IP_HASH_SALT.trim(),
    logLevel: env.LOG_LEVEL?.trim() || 'info',
  });
}

module.exports = { loadConfig, REQUIRED_ENV_NAMES };
