'use strict';

const {
  ERROR_CODES,
  FINALIZE_TOKEN_BYTES,
  LIMITS,
  SCAN_STATUS,
  SUBMISSION_STATUS,
  UUID_PATTERN,
} = require('./constants');
const { HttpError, invalidPayload } = require('./errors');
const { verifyUploadedFile } = require('./fileVerifier');
const { hashIp, safeEqualHex, sha256Hex } = require('./hashing');
const {
  assertAllowedOrigin,
  assertMethod,
  getClientIp,
  readJsonBody,
  respondWithError,
  sendJson,
} = require('./http');
const { createLogger } = require('./logger');

const HTTP_OK = 200;
const HTTP_CONFLICT = 409;
const HTTP_UNPROCESSABLE = 422;
const FINALIZE_TOKEN_HEX_LENGTH = FINALIZE_TOKEN_BYTES * 2;
const HEX_PATTERN = /^[0-9a-f]+$/;

/**
 * @param {Record<string, unknown>} body Parsed JSON body.
 * @returns {{submissionId: string, finalizeToken: string}} Validated identifiers.
 */
function validateFinalizeBody(body) {
  const { submissionId, finalizeToken } = body;
  if (typeof submissionId !== 'string' || !UUID_PATTERN.test(submissionId)) {
    throw invalidPayload('submissionId is invalid');
  }
  const isTokenValid = typeof finalizeToken === 'string'
    && finalizeToken.length === FINALIZE_TOKEN_HEX_LENGTH
    && HEX_PATTERN.test(finalizeToken);
  if (!isTokenValid) throw invalidPayload('finalizeToken is invalid');
  return { submissionId, finalizeToken };
}

/**
 * Loads the submission only if the caller proves ownership with its token.
 * A wrong id and a wrong token give the SAME error (no existence oracle).
 * @returns {Promise<object>} Submission with its files.
 * @throws {HttpError} 404 / 409.
 */
async function loadAuthorizedSubmission({ repository, submissionId, finalizeToken }) {
  const submission = await repository.findSubmissionWithFiles(submissionId);
  const tokenHash = sha256Hex(finalizeToken);
  const isOwner = submission !== null && safeEqualHex(submission.finalize_token_hash, tokenHash);
  if (!isOwner) throw new HttpError(404, ERROR_CODES.NOT_FOUND, 'Submission not found');
  if (submission.status !== SUBMISSION_STATUS.PENDING_UPLOAD) {
    throw new HttpError(HTTP_CONFLICT, ERROR_CODES.ALREADY_FINALIZED, 'Submission already finalized');
  }
  return submission;
}

/**
 * Verifies the files one after another (keeps memory low: one buffer at a time).
 * @returns {Promise<Array<{file: object, result: object}>>}
 */
async function verifyAllFiles({ files, storage, scanner }) {
  const outcomes = [];
  for (const file of files) {
    outcomes.push({ file, result: await verifyUploadedFile({ file, storage, scanner }) });
  }
  return outcomes;
}

/**
 * Marks every file rejected when the real combined size exceeds the limit.
 * @param {Array<{file: object, result: object}>} outcomes Verification outcomes.
 * @returns {Array<{file: object, result: object}>} Possibly downgraded outcomes.
 */
function enforceTotalSize(outcomes) {
  const totalBytes = outcomes.reduce((sum, { result }) => sum + (result.sizeBytes ?? 0), 0);
  if (totalBytes <= LIMITS.MAX_TOTAL_BYTES) return outcomes;
  return outcomes.map(({ file, result }) => ({
    file,
    result: { ...result, scanStatus: SCAN_STATUS.REJECTED, detail: 'total_too_large' },
  }));
}

/** Stores each file's scan result. */
async function persistFileResults(repository, outcomes) {
  for (const { file, result } of outcomes) {
    await repository.updateFile(file.id, {
      scan_status: result.scanStatus,
      scan_detail: result.detail,
      detected_mime: result.detectedKind ?? null,
      sha256: result.sha256 ?? null,
      size_bytes: result.sizeBytes ?? null,
    });
  }
}

/**
 * Rejects the whole submission: deletes every uploaded object, flags the row.
 * @throws {HttpError} Always 422 with the offending slots.
 */
async function rejectSubmission({ services, submission, outcomes }) {
  const { repository, storage, logger } = services;
  await storage.removeObjects(outcomes.map(({ file }) => file.storage_path)).catch((error) => {
    logger.error('could not delete rejected objects', { detail: error.message });
  });
  await repository.updateSubmissionStatus(submission.id, SUBMISSION_STATUS.REJECTED);
  const rejectedFields = outcomes
    .filter(({ result }) => result.scanStatus === SCAN_STATUS.REJECTED)
    .map(({ file }) => file.field_key);
  logger.warn('submission rejected', { submissionId: submission.id, rejectedFields });
  throw new HttpError(HTTP_UNPROCESSABLE, ERROR_CODES.FILE_REJECTED, 'One or more files were rejected', {
    fields: rejectedFields,
  });
}

/**
 * Builds the POST /api/finalize handler (step 2 of 2): after the browser has
 * uploaded the files, the server inspects them before accepting the submission.
 * @param {() => object} getServices Lazy provider of the service bundle.
 * @returns {(req: object, res: object) => Promise<void>} Vercel handler.
 */
function createFinalizeHandler(getServices) {
  const fallbackLogger = createLogger();

  return async function finalizeHandler(req, res) {
    let logger = fallbackLogger;
    try {
      const services = getServices();
      logger = services.logger;
      assertMethod(req, 'POST');
      assertAllowedOrigin(req, services.config.allowedOrigins);

      const ipHash = hashIp(getClientIp(req), services.config.ipHashSalt);
      await services.rateLimiter.consume(`finalize:${ipHash}`, LIMITS.FINALIZE_RATE_LIMIT, LIMITS.RATE_WINDOW_SECONDS);

      const { submissionId, finalizeToken } = validateFinalizeBody(readJsonBody(req));
      const submission = await loadAuthorizedSubmission({ repository: services.repository, submissionId, finalizeToken });
      const outcomes = enforceTotalSize(await verifyAllFiles({
        files: submission.submission_files ?? [],
        storage: services.storage,
        scanner: services.scanner,
      }));
      await persistFileResults(services.repository, outcomes);

      if (outcomes.some(({ result }) => result.scanStatus === SCAN_STATUS.REJECTED)) {
        await rejectSubmission({ services, submission, outcomes });
      }
      await services.repository.updateSubmissionStatus(submission.id, SUBMISSION_STATUS.RECEIVED);
      const pendingScanFields = outcomes
        .filter(({ result }) => result.scanStatus === SCAN_STATUS.SCAN_PENDING)
        .map(({ file }) => file.field_key);
      logger.info('submission received', { submissionId: submission.id, pendingScanFields });
      await services.notifier.notifySubmission({
        submissionId: submission.id,
        ownerName: submission.owner_name,
        ownerEmail: submission.owner_email,
      });
      await services.quota.warnIfNearlyFull();
      sendJson(res, HTTP_OK, { ok: true, status: SUBMISSION_STATUS.RECEIVED });
    } catch (error) {
      respondWithError(res, error, logger);
    }
  };
}

module.exports = { createFinalizeHandler, validateFinalizeBody };
