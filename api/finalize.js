'use strict';

/**
 * POST /api/finalize — step 2: inspects the uploaded files (magic bytes +
 * VirusTotal) and marks the submission as received, or rejects and deletes it.
 */
const { createFinalizeHandler } = require('./_lib/finalizeHandler');
const { getServices } = require('./_lib/services');

module.exports = createFinalizeHandler(getServices);
