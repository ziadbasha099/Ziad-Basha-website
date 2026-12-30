'use strict';

const { ERROR_CODES, LIMITS } = require('./constants');
const { HttpError, invalidPayload } = require('./errors');
const { hashIp } = require('./hashing');
const { assertAllowedOrigin, assertMethod, getClientIp, readJsonBody, respondWithError, sendJson } = require('./http');
const { createLogger } = require('./logger');
const { sanitizeText } = require('./validation');

const HTTP_CREATED = 201;
const HTTP_UNAVAILABLE = 503;
const EMAIL_PATTERN = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;
/** Keep in sync with book-src/src/lib/contact.ts. */
const CONTACT_LIMITS = Object.freeze({ name: 100, email: 254, message: 2000 });

/**
 * Validates the body, including the honeypot and the minimum fill time.
 * @param {Record<string, unknown>} body Parsed JSON body.
 * @param {number} nowMs Current time (ms since epoch).
 * @returns {{name: string, email: string, message: string}} Clean message.
 * @throws {HttpError} 400 on any invalid or automated-looking input.
 */
function validateContact(body, nowMs) {
  const elapsedMs = nowMs - body.startedAt;
  const isPlausible = Number.isFinite(elapsedMs)
    && elapsedMs >= LIMITS.MIN_FILL_TIME_MS
    && elapsedMs <= LIMITS.MAX_FORM_AGE_MS;
  if (body.honeypot || !isPlausible) throw invalidPayload('Request rejected');

  const email = sanitizeText(body.email, { label: 'Email', maxLength: CONTACT_LIMITS.email });
  if (!EMAIL_PATTERN.test(email)) throw invalidPayload('Email is invalid');
  return {
    name: sanitizeText(body.name, { label: 'Name', maxLength: CONTACT_LIMITS.name }),
    email,
    message: sanitizeText(body.message, { label: 'Message', maxLength: CONTACT_LIMITS.message, multiline: true }),
  };
}

/**
 * Order: method → origin → rate limit → validation → e-mail.
 * @param {() => object} getServices Lazy provider of the service bundle.
 * @returns {(req: object, res: object) => Promise<void>} Vercel handler.
 */
function createContactHandler(getServices) {
  const fallbackLogger = createLogger();

  return async function contactHandler(req, res) {
    let logger = fallbackLogger;
    try {
      const services = getServices();
      logger = services.logger;
      assertMethod(req, 'POST');
      assertAllowedOrigin(req, services.config.allowedOrigins);

      const ipHash = hashIp(getClientIp(req), services.config.ipHashSalt);
      await services.rateLimiter.consume(`contact:${ipHash}`, LIMITS.SUBMIT_RATE_LIMIT, LIMITS.RATE_WINDOW_SECONDS);

      const contact = validateContact(readJsonBody(req), services.now());
      if (!services.config.notification) {
        throw new HttpError(HTTP_UNAVAILABLE, ERROR_CODES.CONTACT_UNAVAILABLE, 'Messaging is not configured');
      }
      await services.notifier.sendContactMessage(contact);
      sendJson(res, HTTP_CREATED, { ok: true });
    } catch (error) {
      respondWithError(res, error, logger);
    }
  };
}

module.exports = { createContactHandler, validateContact, CONTACT_LIMITS };
