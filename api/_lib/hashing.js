'use strict';

const crypto = require('node:crypto');

const { FINALIZE_TOKEN_BYTES } = require('./constants');

/**
 * @param {string | Buffer} input Data to hash.
 * @returns {string} Lowercase hex SHA-256.
 */
function sha256Hex(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

/**
 * One-way hash of an IP so raw addresses are never stored.
 * @param {string} ipAddress Client IP.
 * @param {string} salt Secret salt (IP_HASH_SALT).
 * @returns {string} Hex hash.
 */
function hashIp(ipAddress, salt) {
  return sha256Hex(`${salt}:${ipAddress}`);
}

/**
 * @returns {string} Cryptographically random hex token for the finalize step.
 */
function generateToken() {
  return crypto.randomBytes(FINALIZE_TOKEN_BYTES).toString('hex');
}

/**
 * Constant-time comparison of two hex strings.
 * @param {string} left First value.
 * @param {string} right Second value.
 * @returns {boolean} True when equal.
 */
function safeEqualHex(left, right) {
  const leftBuffer = Buffer.from(String(left), 'utf8');
  const rightBuffer = Buffer.from(String(right), 'utf8');
  if (leftBuffer.length !== rightBuffer.length) return false;
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

/** @returns {string} A random RFC 4122 UUID. */
function randomId() {
  return crypto.randomUUID();
}

module.exports = { sha256Hex, hashIp, generateToken, safeEqualHex, randomId };
