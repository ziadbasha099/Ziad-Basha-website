'use strict';

const { LIMITS, SCAN_STATUS } = require('./constants');
const { detectFileKind, getExtension, isExtensionCompatible } = require('./fileSignatures');
const { sha256Hex } = require('./hashing');
const { VERDICT } = require('./virustotal');

/**
 * @param {string} detail Machine-readable reason.
 * @returns {{scanStatus: string, detail: string}} A rejection result.
 */
function rejection(detail) {
  return { scanStatus: SCAN_STATUS.REJECTED, detail };
}

/**
 * Maps a VirusTotal verdict to the file's stored scan status.
 * @param {string} verdict One of VERDICT.
 * @returns {string} SCAN_STATUS value.
 */
function toScanStatus(verdict) {
  if (verdict === VERDICT.MALICIOUS) return SCAN_STATUS.REJECTED;
  if (verdict === VERDICT.PENDING) return SCAN_STATUS.SCAN_PENDING;
  return SCAN_STATUS.CLEAN; // CLEAN or SKIPPED (no API key configured)
}

/**
 * Verifies ONE uploaded object: it exists, has a sane size, its real content
 * (magic bytes) matches its extension, and VirusTotal does not flag it.
 * The extension comes from the server-generated storage path, never the client.
 *
 * @param {object} params
 * @param {{storage_path: string}} params.file File row.
 * @param {{downloadObject: Function}} params.storage Storage gateway.
 * @param {{scan: Function}} params.scanner Antivirus scanner.
 * @returns {Promise<{scanStatus: string, detail: string, detectedKind?: string, sha256?: string, sizeBytes?: number}>}
 */
async function verifyUploadedFile({ file, storage, scanner }) {
  let buffer;
  try {
    buffer = await storage.downloadObject(file.storage_path);
  } catch {
    return rejection('missing_upload');
  }
  if (buffer.length === 0 || buffer.length > LIMITS.MAX_FILE_BYTES) return rejection('invalid_size');

  const detectedKind = detectFileKind(buffer);
  if (!isExtensionCompatible(getExtension(file.storage_path), detectedKind)) {
    // Keep what the content really was, so the cause is visible in the database.
    return { ...rejection('type_mismatch'), detectedKind: detectedKind ?? 'unrecognised', sizeBytes: buffer.length };
  }

  const sha256 = sha256Hex(buffer);
  const fileName = file.storage_path.split('/').pop();
  const { verdict, detail } = await scanner.scan({ buffer, sha256, fileName });
  return { scanStatus: toScanStatus(verdict), detail, detectedKind, sha256, sizeBytes: buffer.length };
}

module.exports = { verifyUploadedFile };
