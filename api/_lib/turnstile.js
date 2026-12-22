'use strict';

const { TURNSTILE_VERIFY_URL, TURNSTILE_TIMEOUT_MS, ERROR_CODES } = require('./constants');
const { HttpError } = require('./errors');

/**
 * Verifies a Cloudflare Turnstile token SERVER-SIDE (the browser result alone
 * proves nothing). Fails closed: if Cloudflare cannot be reached, we refuse.
 *
 * @param {object} params
 * @param {string} params.token Token produced by the widget in the browser.
 * @param {string} params.secretKey TURNSTILE_SECRET_KEY.
 * @param {string} params.remoteIp Client IP (optional extra signal for Cloudflare).
 * @param {string[]} params.allowedHostnames Hostnames the token may come from.
 * @param {typeof fetch} [params.fetchImpl] Injectable fetch (tests).
 * @returns {Promise<void>} Resolves when the token is valid.
 * @throws {HttpError} 403 when invalid, 503 when Cloudflare is unreachable.
 */
async function verifyTurnstileToken({ token, secretKey, remoteIp, allowedHostnames, fetchImpl = fetch }) {
  const formBody = new URLSearchParams({ secret: secretKey, response: token });
  if (remoteIp) formBody.set('remoteip', remoteIp);

  let result;
  try {
    const response = await fetchImpl(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      body: formBody,
      signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Turnstile HTTP ${response.status}`);
    result = await response.json();
  } catch {
    throw new HttpError(503, ERROR_CODES.CAPTCHA_UNAVAILABLE, 'Captcha service unavailable');
  }

  const isHostnameOk = !result.hostname || allowedHostnames.includes(result.hostname);
  if (result.success !== true || !isHostnameOk) {
    throw new HttpError(403, ERROR_CODES.CAPTCHA_FAILED, 'Captcha verification failed');
  }
}

module.exports = { verifyTurnstileToken };
