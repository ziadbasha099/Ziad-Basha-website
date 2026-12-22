'use strict';

/**
 * POST /api/submit — step 1: validates the form, checks Turnstile + rate limit,
 * stores the text fields, and returns one-time signed upload URLs for the files.
 */
const { createSubmitHandler } = require('./_lib/submitHandler');
const { getServices } = require('./_lib/services');

module.exports = createSubmitHandler(getServices);
