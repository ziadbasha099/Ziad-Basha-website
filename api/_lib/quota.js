'use strict';

/**
 * quota.js — keeps the private bucket from filling up.
 *
 *  - warnIfNearlyFull(): e-mails the owner once per day when usage ≥ 80 %.
 *  - ensureRoom(bytes):  before a new upload is allowed, if usage + upload would exceed 95 %,
 *    deletes the FILES of the OLDEST clients, only as many as needed. Submission rows
 *    (name, e-mail, project details) are kept, and files younger than MIN_RETENTION_DAYS
 *    are never touched. If that is not enough, the upload is refused and the owner is alerted.
 */

const { BYTES_PER_MEGABYTE, ERROR_CODES, STORAGE_QUOTA } = require('./constants');
const { HttpError } = require('./errors');

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const PERCENT = 100;
const NAME_PREVIEW_LENGTH = 60;
const MAX_NAMES_IN_MAIL = 15;

/** @param {number} bytes Size. @returns {string} Megabytes with one decimal. */
function toMegabytes(bytes) {
  return (bytes / BYTES_PER_MEGABYTE).toFixed(1);
}

/** @param {string} value Untrusted text. @returns {string} Short single-line version. */
function toPreview(value) {
  return String(value).replace(/\s+/g, ' ').trim().slice(0, NAME_PREVIEW_LENGTH);
}

/**
 * Picks the oldest candidates until enough bytes would be freed.
 * @param {Array<{totalBytes: number}>} candidates Oldest first.
 * @param {number} bytesNeeded Bytes that must be freed.
 * @returns {{chosen: Array<object>, freedBytes: number}}
 */
function selectOldestUntilFreed(candidates, bytesNeeded) {
  const chosen = [];
  let freedBytes = 0;
  for (const candidate of candidates) {
    if (freedBytes >= bytesNeeded) break;
    chosen.push(candidate);
    freedBytes += candidate.totalBytes;
  }
  return { chosen, freedBytes };
}

/**
 * @param {object} params
 * @param {object} params.repository Submissions repository.
 * @param {object} params.storage Storage gateway.
 * @param {{notifyOwner: Function}} params.notifier Owner notifier.
 * @param {number} params.quotaBytes Total storage allowance.
 * @param {{warn: Function, error: Function, info: Function}} params.logger Logger.
 * @param {() => number} params.now Clock (ms).
 * @returns {{ensureRoom: (incomingBytes: number) => Promise<void>, warnIfNearlyFull: () => Promise<void>}}
 */
function createQuotaGuard({ repository, storage, notifier, quotaBytes, logger, now }) {
  const purgeLimitBytes = quotaBytes * STORAGE_QUOTA.PURGE_RATIO;
  const warnLimitBytes = quotaBytes * STORAGE_QUOTA.WARN_RATIO;
  const percentOfQuota = (bytes) => Math.round((bytes / quotaBytes) * PERCENT);

  /** Reads usage; resolves null (fail open) if it cannot be read. */
  async function readUsage() {
    try {
      return await repository.getStorageUsageBytes();
    } catch (error) {
      logger.error('could not read storage usage', { detail: error.message });
      return null;
    }
  }

  /** Deletes the objects in small chunks, then marks the submissions as purged. */
  async function purge(chosen) {
    const paths = chosen.flatMap((submission) => submission.objectPaths);
    for (let start = 0; start < paths.length; start += STORAGE_QUOTA.REMOVE_CHUNK_SIZE) {
      await storage.removeObjects(paths.slice(start, start + STORAGE_QUOTA.REMOVE_CHUNK_SIZE));
    }
    await repository.markFilesPurged(chosen.map((submission) => submission.id));
  }

  async function announcePurge(chosen, freedBytes, usageAfterBytes) {
    const names = chosen.slice(0, MAX_NAMES_IN_MAIL)
      .map((submission) => `- ${toPreview(submission.ownerName)} (${String(submission.createdAt).slice(0, 10)})`);
    const more = chosen.length > MAX_NAMES_IN_MAIL ? [`... و${chosen.length - MAX_NAMES_IN_MAIL} آخرين`] : [];
    await notifier.notifyOwner({
      subject: `تم حذف ملفات ${chosen.length} عميل قديم لتوفير مساحة`,
      text: [
        'امتلأت مساحة الملفات تقريباً، فحذف النظام ملفات أقدم العملاء ليتسع لطلب جديد.',
        `عدد العملاء: ${chosen.length}`,
        `المساحة المحررة: ${toMegabytes(freedBytes)} MB`,
        `الاستخدام الآن: ${percentOfQuota(usageAfterBytes)}%`,
        '',
        'العملاء الذين حُذفت ملفاتهم (بياناتهم النصية وبريدهم ما زالت محفوظة في جدول submissions):',
        ...names,
        ...more,
      ].join('\n'),
    });
  }

  /** Alerts the owner that nothing more can be deleted (rate-limited by a cooldown). */
  async function alertStorageFull(usageBytes) {
    const mayAlert = await repository.claimAlert(STORAGE_QUOTA.FULL_ALERT_KEY, STORAGE_QUOTA.FULL_ALERT_COOLDOWN_SECONDS);
    if (!mayAlert) return;
    await notifier.notifyOwner({
      subject: 'مساحة الملفات ممتلئة: رُفض طلب عميل جديد',
      text: [
        `الاستخدام: ${percentOfQuota(usageBytes)}% (${toMegabytes(usageBytes)} MB).`,
        `لا توجد ملفات أقدم من ${STORAGE_QUOTA.MIN_RETENTION_DAYS} يوماً يمكن حذفها تلقائياً.`,
        'حمّل أو احذف ملفات قديمة يدوياً من Supabase ثم Storage ثم project-uploads، أو ارفع خطة التخزين.',
      ].join('\n'),
    });
  }

  /**
   * Makes room for an upload, deleting the oldest clients' files if (and only as far as) needed.
   * @param {number} incomingBytes Declared total size of the new files.
   * @throws {HttpError} 503 storage_full when no room can be made.
   */
  async function ensureRoom(incomingBytes) {
    if (incomingBytes <= 0) return;
    const usageBytes = await readUsage();
    if (usageBytes === null) return;
    const bytesNeeded = usageBytes + incomingBytes - purgeLimitBytes;
    if (bytesNeeded <= 0) return;

    const cutoffIso = new Date(now() - STORAGE_QUOTA.MIN_RETENTION_DAYS * MILLISECONDS_PER_DAY).toISOString();
    const candidates = await repository.listPurgeableSubmissions(cutoffIso, STORAGE_QUOTA.PURGE_BATCH_LIMIT);
    const { chosen, freedBytes } = selectOldestUntilFreed(candidates, bytesNeeded);
    if (freedBytes < bytesNeeded) {
      await alertStorageFull(usageBytes);
      throw new HttpError(503, ERROR_CODES.STORAGE_FULL, 'Storage is temporarily full');
    }
    await purge(chosen);
    logger.info('old files purged', { clients: chosen.length, freedBytes });
    await announcePurge(chosen, freedBytes, usageBytes - freedBytes);
  }

  /** Sends the 80 % warning at most once per cooldown. Never throws. */
  async function warnIfNearlyFull() {
    try {
      const usageBytes = await readUsage();
      if (usageBytes === null || usageBytes < warnLimitBytes) return;
      const mayAlert = await repository.claimAlert(STORAGE_QUOTA.WARNING_ALERT_KEY, STORAGE_QUOTA.WARNING_COOLDOWN_SECONDS);
      if (!mayAlert) return;
      await notifier.notifyOwner({
        subject: `تنبيه: مساحة الملفات وصلت ${percentOfQuota(usageBytes)}%`,
        text: [
          `المستخدم: ${toMegabytes(usageBytes)} MB من ${toMegabytes(quotaBytes)} MB.`,
          '',
          `عند ${Math.round(STORAGE_QUOTA.PURGE_RATIO * PERCENT)}% سيحذف النظام تلقائياً ملفات أقدم العملاء، بالقدر اللازم فقط،`,
          `ولن يمسّ ملفات أحدث من ${STORAGE_QUOTA.MIN_RETENTION_DAYS} يوماً، ولن يحذف بيانات العملاء النصية.`,
          'إن أردت الاحتفاظ بملفات معينة فحمّلها الآن من Supabase ثم Storage ثم project-uploads.',
        ].join('\n'),
      });
    } catch (error) {
      logger.warn('storage warning failed', { detail: error.message });
    }
  }

  return { ensureRoom, warnIfNearlyFull };
}

module.exports = { createQuotaGuard, selectOldestUntilFreed };
