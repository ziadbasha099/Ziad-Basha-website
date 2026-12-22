'use strict';

const { ERROR_CODES } = require('./constants');

/**
 * Error that is safe to show to the client: carries an HTTP status and a
 * stable machine-readable code. Anything that is NOT an HttpError is treated
 * as internal and answered with a generic 500 (details only go to the logs).
 */
class HttpError extends Error {
  /**
   * @param {number} statusCode HTTP status to answer with.
   * @param {string} code One of ERROR_CODES.
   * @param {string} message Client-safe description.
   * @param {Record<string, unknown>} [extra] Extra client-safe JSON fields.
   */
  constructor(statusCode, code, message, extra = {}) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.code = code;
    this.extra = extra;
  }
}

/**
 * Error thrown when required environment variables are missing.
 * Lists variable NAMES only, never values.
 */
class ConfigError extends Error {
  /** @param {string[]} missingNames Names of the missing variables. */
  constructor(missingNames) {
    super(`Missing required environment variables: ${missingNames.join(', ')}`);
    this.name = 'ConfigError';
    this.missingNames = missingNames;
  }
}

/**
 * Shortcut for the 400 "invalid payload" error.
 * @param {string} message Client-safe reason (no user data echoed back).
 * @returns {HttpError}
 */
function invalidPayload(message) {
  return new HttpError(400, ERROR_CODES.INVALID_PAYLOAD, message);
}

module.exports = { HttpError, ConfigError, invalidPayload };
