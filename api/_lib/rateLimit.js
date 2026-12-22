'use strict';

const { ERROR_CODES } = require('./constants');
const { HttpError } = require('./errors');

const RATE_LIMIT_RPC_NAME = 'check_rate_limit';

/**
 * Rate limiter backed by the atomic Postgres function `check_rate_limit`.
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase Service-role client.
 * @returns {{consume: (bucketKey: string, limit: number, windowSeconds: number) => Promise<void>}}
 */
function createRateLimiter(supabase) {
  /**
   * Counts one hit and throws when the caller is over the limit.
   * @param {string} bucketKey e.g. "submit:<ip-hash>".
   * @param {number} limit Max hits per window.
   * @param {number} windowSeconds Window length.
   * @returns {Promise<void>}
   * @throws {HttpError} 429 when exceeded. Other errors (DB down) propagate as 500.
   */
  async function consume(bucketKey, limit, windowSeconds) {
    const { data: isAllowed, error } = await supabase.rpc(RATE_LIMIT_RPC_NAME, {
      p_bucket_key: bucketKey,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) throw new Error(`Rate limit check failed: ${error.message}`);
    if (isAllowed !== true) {
      throw new HttpError(429, ERROR_CODES.RATE_LIMITED, 'Too many requests, please try later');
    }
  }

  return { consume };
}

module.exports = { createRateLimiter };
