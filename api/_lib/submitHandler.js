'use strict';

const { LIMITS, SUBMISSION_STATUS, STORAGE_BUCKET } = require('./constants');
const { getContentType, getExtension } = require('./fileSignatures');
const { generateToken, hashIp, randomId, sha256Hex } = require('./hashing');
const {
  assertAllowedOrigin,
  assertMethod,
  getClientIp,
  readJsonBody,
  respondWithError,
  sendJson,
} = require('./http');
const { createLogger } = require('./logger');
const { validateSubmissionPayload } = require('./validation');

const HTTP_CREATED = 201;

/**
 * @param {object} payload Validated payload.
 * @param {string} ipHash Salted IP hash.
 * @param {string} finalizeToken Secret returned to the browser (only its hash is stored).
 * @returns {object} Row for `submissions`.
 */
function buildSubmissionRecord(payload, ipHash, finalizeToken) {
  const { fields, noFileFields } = payload;
  return {
    status: SUBMISSION_STATUS.PENDING_UPLOAD,
    owner_name: fields.ownerName,
    owner_email: fields.ownerEmail,
    owner_phone: fields.ownerPhone || null,
    project_name: fields.projectName,
    site_type: fields.siteType,
    site_style: fields.siteStyle,
    pages_count: fields.pagesCount,
    other_details: fields.otherDetails || null,
    no_file_fields: noFileFields,
    finalize_token_hash: sha256Hex(finalizeToken),
    ip_hash: ipHash,
  };
}

/**
 * Storage path is fully server-generated: user names never reach the path.
 * @param {string} submissionId Submission id.
 * @param {{fieldKey: string, originalName: string, extension: string}} descriptor Validated file.
 * @returns {object} Row for `submission_files`.
 */
function buildFileRow(submissionId, descriptor) {
  return {
    submission_id: submissionId,
    field_key: descriptor.fieldKey,
    original_name: descriptor.originalName,
    storage_path: `${submissionId}/${descriptor.fieldKey}-${randomId()}.${descriptor.extension}`,
  };
}

/**
 * @param {{createSignedUpload: Function}} storage Storage gateway.
 * @param {{field_key: string, storage_path: string}} fileRow File row.
 * @returns {Promise<{fieldKey: string, signedUrl: string, contentType: string}>}
 */
async function issueUpload(storage, fileRow) {
  const { signedUrl } = await storage.createSignedUpload(fileRow.storage_path);
  return {
    fieldKey: fileRow.field_key,
    signedUrl,
    contentType: getContentType(getExtension(fileRow.storage_path)),
  };
}

/**
 * Creates the submission + file rows and one-time upload URLs.
 * Rolls the rows back if anything fails midway.
 * @param {object} params
 * @returns {Promise<{submissionId: string, finalizeToken: string, uploads: Array<object>}>}
 */
async function createSubmission({ services, payload, ipHash }) {
  const { repository, storage, logger } = services;
  const finalizeToken = generateToken();
  const submissionId = await repository.insertSubmission(buildSubmissionRecord(payload, ipHash, finalizeToken));
  try {
    const fileRows = payload.files.map((descriptor) => buildFileRow(submissionId, descriptor));
    await repository.insertFiles(fileRows);
    const uploads = await Promise.all(fileRows.map((row) => issueUpload(storage, row)));
    return { submissionId, finalizeToken, uploads };
  } catch (error) {
    await repository.deleteSubmission(submissionId).catch((rollbackError) => {
      logger.error('rollback failed', { detail: rollbackError.message });
    });
    throw error;
  }
}

/**
 * Builds the POST /api/submit handler (step 1 of 2).
 * Order: method → origin → rate limit → validation/bot signals → Turnstile → DB.
 * @param {() => object} getServices Lazy provider of the service bundle.
 * @returns {(req: object, res: object) => Promise<void>} Vercel handler.
 */
function createSubmitHandler(getServices) {
  const fallbackLogger = createLogger();

  return async function submitHandler(req, res) {
    let logger = fallbackLogger;
    try {
      const services = getServices();
      logger = services.logger;
      assertMethod(req, 'POST');
      assertAllowedOrigin(req, services.config.allowedOrigins);

      const clientIp = getClientIp(req);
      const ipHash = hashIp(clientIp, services.config.ipHashSalt);
      await services.rateLimiter.consume(`submit:${ipHash}`, LIMITS.SUBMIT_RATE_LIMIT, LIMITS.RATE_WINDOW_SECONDS);

      const payload = validateSubmissionPayload(readJsonBody(req), services.now(), {
        isCaptchaRequired: services.isCaptchaEnabled,
      });
      await services.verifyTurnstile({ token: payload.turnstileToken, remoteIp: clientIp });
      await services.quota.ensureRoom(payload.files.reduce((total, file) => total + file.sizeBytes, 0));

      const result = await createSubmission({ services, payload, ipHash });
      logger.info('submission created', { submissionId: result.submissionId, files: result.uploads.length, bucket: STORAGE_BUCKET });
      sendJson(res, HTTP_CREATED, { ok: true, ...result });
    } catch (error) {
      respondWithError(res, error, logger);
    }
  };
}

module.exports = { createSubmitHandler, buildSubmissionRecord, buildFileRow };
