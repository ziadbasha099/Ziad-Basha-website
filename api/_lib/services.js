'use strict';

const { createClient } = require('@supabase/supabase-js');
const nodemailer = require('nodemailer');

const { loadConfig } = require('./config');
const { STORAGE_BUCKET } = require('./constants');
const { createLogger } = require('./logger');
const { createEmailNotifier, disabledNotifier } = require('./notifier');
const { createQuotaGuard } = require('./quota');
const { createRateLimiter } = require('./rateLimit');
const { createStorageGateway } = require('./storage');
const { createSubmissionsRepository } = require('./submissionsRepository');
const { verifyTurnstileToken } = require('./turnstile');
const { createVirusTotalScanner } = require('./virustotal');

const GMAIL_SMTP_HOST = 'smtp.gmail.com';
const GMAIL_SMTP_SSL_PORT = 465;
const SMTP_CONNECTION_TIMEOUT_MS = 10000;
const SMTP_SOCKET_TIMEOUT_MS = 15000;

let cachedServices = null;

/**
 * Builds the e-mail notifier from Gmail SMTP credentials (or a no-op when unset).
 * @param {object} config Loaded configuration.
 * @param {object} logger Logger.
 * @returns {{notifySubmission: Function}}
 */
function buildNotifier(config, logger) {
  if (!config.notification) {
    logger.warn('SMTP_USER / SMTP_APP_PASSWORD / NOTIFY_EMAIL not set: e-mail notifications are disabled');
    return disabledNotifier;
  }
  const { smtpUser, smtpAppPassword, notifyEmail } = config.notification;
  const transporter = nodemailer.createTransport({
    host: GMAIL_SMTP_HOST,
    port: GMAIL_SMTP_SSL_PORT,
    secure: true,
    auth: { user: smtpUser, pass: smtpAppPassword },
    connectionTimeout: SMTP_CONNECTION_TIMEOUT_MS,
    socketTimeout: SMTP_SOCKET_TIMEOUT_MS,
  });
  return createEmailNotifier({
    transporter,
    from: smtpUser,
    to: notifyEmail,
    projectRef: config.supabaseProjectRef,
    tableId: config.submissionsTableId,
    logger,
  });
}

/**
 * Builds (once per warm function instance) every service the handlers need.
 * Reads secrets from environment variables only. Throws ConfigError when
 * something is missing, which the handlers turn into a generic 500.
 * @returns {Readonly<object>} Service bundle.
 */
function getServices() {
  if (cachedServices) return cachedServices;

  const config = loadConfig();
  const logger = createLogger(config.logLevel);
  const supabase = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  if (!config.virusTotalApiKey) logger.warn('VIRUSTOTAL_API_KEY not set: files are checked by magic bytes only');
  const isCaptchaEnabled = Boolean(config.turnstileSecretKey);
  if (!isCaptchaEnabled) logger.warn('TURNSTILE_SECRET_KEY not set: captcha is disabled (honeypot, timing and rate limit still apply)');

  const now = () => Date.now();
  const repository = createSubmissionsRepository(supabase);
  const storage = createStorageGateway(supabase, STORAGE_BUCKET);
  const notifier = buildNotifier(config, logger);

  cachedServices = Object.freeze({
    config,
    logger,
    isCaptchaEnabled,
    now,
    rateLimiter: createRateLimiter(supabase),
    repository,
    storage,
    scanner: createVirusTotalScanner({ apiKey: config.virusTotalApiKey, logger }),
    notifier,
    quota: createQuotaGuard({ repository, storage, notifier, quotaBytes: config.storageQuotaBytes, logger, now }),
    verifyTurnstile: async ({ token, remoteIp }) => {
      if (!isCaptchaEnabled) return;
      await verifyTurnstileToken({
        token,
        remoteIp,
        secretKey: config.turnstileSecretKey,
        allowedHostnames: config.allowedHostnames,
      });
    },
  });
  return cachedServices;
}

module.exports = { getServices };
