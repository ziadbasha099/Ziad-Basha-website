'use strict';

/**
 * fileSignatures.js — decides what a file REALLY is by reading its first bytes
 * (magic numbers). The client-supplied extension / MIME type is never trusted.
 */

const TEXT_SAMPLE_BYTES = 8192;
const MAX_EXTENSION_LENGTH = 5;
const ISO_BMFF_BRAND_OFFSET = 8;
const ISO_BMFF_TYPE_OFFSET = 4;
const ISO_BMFF_MIN_BYTES = 12;
const WEBP_TAG_OFFSET = 8;
const ASCII_TAB = 9;
const ASCII_LINE_FEED = 10;
const ASCII_CARRIAGE_RETURN = 13;
const ASCII_SPACE = 32;
const ASCII_DELETE = 127;
const TEXT_ALLOWED_CONTROL_BYTES = new Set([ASCII_TAB, ASCII_LINE_FEED, ASCII_CARRIAGE_RETURN]);

/** Detected content kinds. */
const KIND = Object.freeze({
  PNG: 'png',
  JPEG: 'jpeg',
  GIF: 'gif',
  WEBP: 'webp',
  PDF: 'pdf',
  MP4: 'mp4',
  MOV: 'mov',
  AVIF: 'avif',
  WEBM: 'webm',
  FIGMA: 'figma',
  TEXT: 'text',
});

/**
 * Pictures are often saved under the wrong picture extension (a WebP/AVIF
 * downloaded from a website and named ".jpg" is very common). All of these are
 * safe raster formats, so ANY of them is accepted under ANY picture extension.
 * A picture extension still never accepts a PDF, video, text or executable.
 */
const IMAGE_KINDS = Object.freeze([KIND.PNG, KIND.JPEG, KIND.WEBP, KIND.GIF, KIND.AVIF]);

/**
 * Allow-list: extension → accepted detected kinds + the Content-Type used for
 * the upload. SVG / HTML / JS / archives / executables are deliberately absent.
 */
const ALLOWED_EXTENSIONS = Object.freeze({
  png: { kinds: IMAGE_KINDS, contentType: 'image/png' },
  jpg: { kinds: IMAGE_KINDS, contentType: 'image/jpeg' },
  jpeg: { kinds: IMAGE_KINDS, contentType: 'image/jpeg' },
  webp: { kinds: IMAGE_KINDS, contentType: 'image/webp' },
  gif: { kinds: IMAGE_KINDS, contentType: 'image/gif' },
  pdf: { kinds: [KIND.PDF], contentType: 'application/pdf' },
  mp4: { kinds: [KIND.MP4, KIND.MOV], contentType: 'video/mp4' },
  mov: { kinds: [KIND.MOV], contentType: 'video/quicktime' },
  webm: { kinds: [KIND.WEBM], contentType: 'video/webm' },
  txt: { kinds: [KIND.TEXT], contentType: 'text/plain' },
  md: { kinds: [KIND.TEXT], contentType: 'text/markdown' },
  fig: { kinds: [KIND.FIGMA], contentType: 'application/octet-stream' },
});

const SIGNATURES = Object.freeze({
  [KIND.PNG]: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  [KIND.JPEG]: [0xff, 0xd8, 0xff],
  [KIND.PDF]: [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
  [KIND.WEBM]: [0x1a, 0x45, 0xdf, 0xa3],
});
const GIF_SIGNATURES = Object.freeze(['GIF87a', 'GIF89a']);
const FIGMA_NATIVE_SIGNATURE = 'fig-kiwi';
const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04]; // newer .fig files are ZIP containers
const MOV_BRAND = 'qt  ';
const AVIF_BRANDS = Object.freeze(['avif', 'avis']);

/**
 * @param {Buffer} buffer Data to inspect.
 * @param {number} offset Start position.
 * @param {ReadonlyArray<number>} expectedBytes Bytes that must be found there.
 * @returns {boolean}
 */
function hasBytesAt(buffer, offset, expectedBytes) {
  if (buffer.length < offset + expectedBytes.length) return false;
  return expectedBytes.every((byte, index) => buffer[offset + index] === byte);
}

/**
 * @param {Buffer} buffer Data to inspect.
 * @param {number} start Inclusive start.
 * @param {number} end Exclusive end.
 * @returns {string} ASCII text of that range.
 */
function asciiSlice(buffer, start, end) {
  return buffer.toString('latin1', start, end);
}

/**
 * Plain-text check: valid UTF-8 and no control bytes in the first 8 KB.
 * @param {Buffer} buffer File content.
 * @returns {boolean}
 */
function looksLikeText(buffer) {
  const sample = buffer.subarray(0, TEXT_SAMPLE_BYTES);
  for (const byte of sample) {
    const isForbiddenControl = byte < ASCII_SPACE && !TEXT_ALLOWED_CONTROL_BYTES.has(byte);
    if (isForbiddenControl || byte === ASCII_DELETE) return false;
  }
  try {
    // stream:true tolerates a multi-byte character cut by the sample boundary.
    new TextDecoder('utf-8', { fatal: true }).decode(sample, { stream: true });
    return true;
  } catch {
    return false;
  }
}

/**
 * Detects MP4 / MOV through the ISO base media "ftyp" box.
 * @param {Buffer} buffer File content.
 * @returns {string | null} KIND.AVIF, KIND.MOV, KIND.MP4 or null.
 */
function detectIsoVideo(buffer) {
  if (buffer.length < ISO_BMFF_MIN_BYTES) return null;
  if (asciiSlice(buffer, ISO_BMFF_TYPE_OFFSET, ISO_BMFF_BRAND_OFFSET) !== 'ftyp') return null;
  const brand = asciiSlice(buffer, ISO_BMFF_BRAND_OFFSET, ISO_BMFF_MIN_BYTES);
  if (AVIF_BRANDS.includes(brand)) return KIND.AVIF; // a picture, not a video
  return brand === MOV_BRAND ? KIND.MOV : KIND.MP4;
}

/**
 * @param {Buffer} buffer File content.
 * @returns {string | null} Image/PDF/WebM kind, or null.
 */
function detectBinaryDocument(buffer) {
  if (hasBytesAt(buffer, 0, SIGNATURES[KIND.PNG])) return KIND.PNG;
  if (hasBytesAt(buffer, 0, SIGNATURES[KIND.JPEG])) return KIND.JPEG;
  if (GIF_SIGNATURES.includes(asciiSlice(buffer, 0, 6))) return KIND.GIF;
  const isWebp = asciiSlice(buffer, 0, 4) === 'RIFF' && asciiSlice(buffer, WEBP_TAG_OFFSET, WEBP_TAG_OFFSET + 4) === 'WEBP';
  if (isWebp) return KIND.WEBP;
  if (hasBytesAt(buffer, 0, SIGNATURES[KIND.PDF])) return KIND.PDF;
  if (hasBytesAt(buffer, 0, SIGNATURES[KIND.WEBM])) return KIND.WEBM;
  return null;
}

/**
 * Detects the real kind of a file from its content.
 * @param {Buffer} buffer Full file (or at least its first 8 KB).
 * @returns {string | null} A KIND value, or null when unrecognised/unsafe.
 * @example detectFileKind(fs.readFileSync('logo.png')); // "png"
 */
function detectFileKind(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) return null;
  const binaryKind = detectBinaryDocument(buffer) ?? detectIsoVideo(buffer);
  if (binaryKind) return binaryKind;
  const isFigma = asciiSlice(buffer, 0, FIGMA_NATIVE_SIGNATURE.length) === FIGMA_NATIVE_SIGNATURE
    || hasBytesAt(buffer, 0, ZIP_SIGNATURE);
  if (isFigma) return KIND.FIGMA;
  return looksLikeText(buffer) ? KIND.TEXT : null;
}

/**
 * Extracts a safe lowercase extension from a file name ("" when unusable).
 * @param {string} fileName Untrusted client file name.
 * @returns {string} e.g. "png".
 */
function getExtension(fileName) {
  const lastDotIndex = typeof fileName === 'string' ? fileName.lastIndexOf('.') : -1;
  if (lastDotIndex < 0) return '';
  const extension = fileName.slice(lastDotIndex + 1).toLowerCase();
  const isSafe = /^[a-z0-9]+$/.test(extension) && extension.length <= MAX_EXTENSION_LENGTH;
  return isSafe ? extension : '';
}

/**
 * @param {string} extension Lowercase extension without the dot.
 * @returns {boolean} True when the extension is on the allow-list.
 */
function isAllowedExtension(extension) {
  return Object.hasOwn(ALLOWED_EXTENSIONS, extension);
}

/**
 * @param {string} extension Allowed extension.
 * @param {string | null} detectedKind Result of detectFileKind().
 * @returns {boolean} True when the real content matches the extension.
 */
function isExtensionCompatible(extension, detectedKind) {
  if (!isAllowedExtension(extension) || !detectedKind) return false;
  return ALLOWED_EXTENSIONS[extension].kinds.includes(detectedKind);
}

/**
 * @param {string} extension Allowed extension.
 * @returns {string} Content-Type to use for the upload.
 * @throws {Error} When the extension is not allowed.
 */
function getContentType(extension) {
  if (!isAllowedExtension(extension)) throw new Error(`Extension not allowed: ${extension}`);
  return ALLOWED_EXTENSIONS[extension].contentType;
}

module.exports = {
  KIND,
  ALLOWED_EXTENSIONS,
  detectFileKind,
  getExtension,
  isAllowedExtension,
  isExtensionCompatible,
  getContentType,
};
