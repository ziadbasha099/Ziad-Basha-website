'use strict';

const { VIRUSTOTAL } = require('./constants');

/** Outcomes of a scan. */
const VERDICT = Object.freeze({
  CLEAN: 'clean',
  MALICIOUS: 'malicious',
  PENDING: 'pending', // could not get a final answer in time → keep quarantined
  SKIPPED: 'skipped', // no API key configured
});

const HTTP_NOT_FOUND = 404;

/**
 * @param {Record<string, number> | undefined} stats VirusTotal engine counters.
 * @returns {boolean} True when enough engines flag the file.
 */
function isFlaggedMalicious(stats = {}) {
  const flaggedCount = (stats.malicious ?? 0) + (stats.suspicious ?? 0);
  return flaggedCount >= VIRUSTOTAL.MALICIOUS_VERDICT_THRESHOLD;
}

/**
 * Creates a VirusTotal v3 scanner (hash lookup first, upload only if unknown).
 * Without an API key every scan returns SKIPPED so the form still works.
 *
 * @param {object} params
 * @param {string | null} params.apiKey VIRUSTOTAL_API_KEY (optional).
 * @param {{warn: Function, info: Function}} params.logger Logger.
 * @param {typeof fetch} [params.fetchImpl] Injectable fetch (tests).
 * @param {(ms: number) => Promise<void>} [params.sleep] Injectable delay (tests).
 * @returns {{scan: (file: {buffer: Buffer, sha256: string, fileName: string}) => Promise<{verdict: string, detail: string}>}}
 */
function createVirusTotalScanner({ apiKey, logger, fetchImpl = fetch, sleep = defaultSleep }) {
  /** Authenticated request helper with a timeout. */
  async function request(path, options = {}) {
    return fetchImpl(`${VIRUSTOTAL.BASE_URL}${path}`, {
      ...options,
      headers: { 'x-apikey': apiKey, accept: 'application/json', ...options.headers },
      signal: AbortSignal.timeout(VIRUSTOTAL.REQUEST_TIMEOUT_MS),
    });
  }

  /** Looks the hash up; resolves null when VirusTotal has never seen the file. */
  async function lookupByHash(sha256) {
    const response = await request(`/files/${sha256}`);
    if (response.status === HTTP_NOT_FOUND) return null;
    if (!response.ok) throw new Error(`VirusTotal lookup HTTP ${response.status}`);
    const payload = await response.json();
    return payload?.data?.attributes?.last_analysis_stats ?? null;
  }

  /** Uploads the file for analysis; resolves the analysis id. */
  async function submitFile({ buffer, fileName }) {
    const form = new FormData();
    form.append('file', new Blob([buffer]), fileName);
    const response = await request('/files', { method: 'POST', body: form });
    if (!response.ok) throw new Error(`VirusTotal upload HTTP ${response.status}`);
    const payload = await response.json();
    return payload?.data?.id;
  }

  /** Polls the analysis until it completes; resolves stats or null on timeout. */
  async function waitForAnalysis(analysisId) {
    for (let attempt = 0; attempt < VIRUSTOTAL.MAX_POLL_ATTEMPTS; attempt += 1) {
      await sleep(VIRUSTOTAL.POLL_INTERVAL_MS);
      const response = await request(`/analyses/${analysisId}`);
      if (!response.ok) throw new Error(`VirusTotal analysis HTTP ${response.status}`);
      const payload = await response.json();
      if (payload?.data?.attributes?.status === 'completed') return payload.data.attributes.stats ?? {};
    }
    return null;
  }

  /** Scans one file; never throws (any failure → PENDING = quarantined). */
  async function scan({ buffer, sha256, fileName }) {
    if (!apiKey) return { verdict: VERDICT.SKIPPED, detail: 'virustotal_not_configured' };
    try {
      return await runScan({ buffer, sha256, fileName });
    } catch (error) {
      logger.warn('virustotal scan unavailable', { detail: error.message });
      return { verdict: VERDICT.PENDING, detail: 'virustotal_unavailable' };
    }
  }

  async function runScan({ buffer, sha256, fileName }) {
    let stats = await lookupByHash(sha256);
    if (!stats) {
      if (buffer.length > VIRUSTOTAL.MAX_UPLOAD_BYTES) return { verdict: VERDICT.PENDING, detail: 'too_large_for_virustotal' };
      const analysisId = await submitFile({ buffer, fileName });
      stats = await waitForAnalysis(analysisId);
      if (!stats) return { verdict: VERDICT.PENDING, detail: 'analysis_timeout' };
    }
    return isFlaggedMalicious(stats)
      ? { verdict: VERDICT.MALICIOUS, detail: 'flagged_by_virustotal' }
      : { verdict: VERDICT.CLEAN, detail: 'virustotal_clean' };
  }

  return { scan };
}

/** @param {number} milliseconds Delay length. @returns {Promise<void>} */
function defaultSleep(milliseconds) {
  return new Promise((resolve) => { setTimeout(resolve, milliseconds); });
}

module.exports = { createVirusTotalScanner, VERDICT };
