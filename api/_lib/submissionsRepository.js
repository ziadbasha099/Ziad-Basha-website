'use strict';

/**
 * submissionsRepository.js — all database access for the form, in one place.
 * Queries use the supabase-js builder (parameterised), never string-built SQL.
 */

const SUBMISSIONS_TABLE = 'submissions';
const FILES_TABLE = 'submission_files';

/**
 * @param {{message: string} | null} error Supabase error.
 * @param {string} action What was being attempted.
 * @throws {Error} Internal error (never shown to the client).
 */
function throwIfError(error, action) {
  if (error) throw new Error(`${action} failed: ${error.message}`);
}

/**
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase Service-role client.
 */
function createSubmissionsRepository(supabase) {
  /**
   * @param {object} record Row for `submissions` (snake_case columns).
   * @returns {Promise<string>} New submission id.
   */
  async function insertSubmission(record) {
    const { data, error } = await supabase.from(SUBMISSIONS_TABLE).insert(record).select('id').single();
    throwIfError(error, 'Insert submission');
    return data.id;
  }

  /** @param {Array<object>} rows Rows for `submission_files`. */
  async function insertFiles(rows) {
    if (rows.length === 0) return;
    const { error } = await supabase.from(FILES_TABLE).insert(rows);
    throwIfError(error, 'Insert files');
  }

  /** @param {string} submissionId Cascades to its file rows. */
  async function deleteSubmission(submissionId) {
    const { error } = await supabase.from(SUBMISSIONS_TABLE).delete().eq('id', submissionId);
    throwIfError(error, 'Delete submission');
  }

  /**
   * @param {string} submissionId Submission id.
   * @returns {Promise<object | null>} Submission with its `submission_files`, or null.
   */
  async function findSubmissionWithFiles(submissionId) {
    const { data, error } = await supabase
      .from(SUBMISSIONS_TABLE)
      .select('id, status, finalize_token_hash, owner_name, owner_email, submission_files(id, field_key, storage_path)')
      .eq('id', submissionId)
      .maybeSingle();
    throwIfError(error, 'Load submission');
    return data;
  }

  /**
   * @param {string} fileId File row id.
   * @param {object} changes Columns to update (scan results).
   */
  async function updateFile(fileId, changes) {
    const { error } = await supabase.from(FILES_TABLE).update(changes).eq('id', fileId);
    throwIfError(error, 'Update file');
  }

  /**
   * @param {string} submissionId Submission id.
   * @param {string} status New SUBMISSION_STATUS value.
   */
  async function updateSubmissionStatus(submissionId, status) {
    const { error } = await supabase.from(SUBMISSIONS_TABLE).update({ status }).eq('id', submissionId);
    throwIfError(error, 'Update submission status');
  }

  /** @returns {Promise<number>} Bytes currently stored in the private bucket. */
  async function getStorageUsageBytes() {
    const { data, error } = await supabase.rpc('storage_usage_bytes');
    throwIfError(error, 'Read storage usage');
    return Number(data);
  }

  /**
   * Oldest-first submissions that still have files and are older than the cutoff.
   * @param {string} olderThanIso ISO timestamp (retention cutoff).
   * @param {number} limit Maximum rows.
   * @returns {Promise<Array<{id: string, createdAt: string, ownerName: string, totalBytes: number, objectPaths: string[]}>>}
   */
  async function listPurgeableSubmissions(olderThanIso, limit) {
    const { data, error } = await supabase.rpc('list_purgeable_submissions', {
      p_older_than: olderThanIso,
      p_limit: limit,
    });
    throwIfError(error, 'List purgeable submissions');
    return data.map((row) => ({
      id: row.out_submission_id,
      createdAt: row.out_created_at,
      ownerName: row.out_owner_name,
      totalBytes: Number(row.out_total_bytes),
      objectPaths: row.out_object_paths,
    }));
  }

  /** @param {string[]} submissionIds Submissions whose files were just deleted. */
  async function markFilesPurged(submissionIds) {
    const { error } = await supabase
      .from(SUBMISSIONS_TABLE)
      .update({ files_purged_at: new Date().toISOString() })
      .in('id', submissionIds);
    throwIfError(error, 'Mark files purged');
  }

  /**
   * Atomically claims an alert slot.
   * @param {string} alertKey Alert kind.
   * @param {number} cooldownSeconds Minimum time between two alerts of this kind.
   * @returns {Promise<boolean>} True when the caller may send the alert now.
   */
  async function claimAlert(alertKey, cooldownSeconds) {
    const { data, error } = await supabase.rpc('claim_alert', {
      p_alert_key: alertKey,
      p_cooldown_seconds: cooldownSeconds,
    });
    throwIfError(error, 'Claim alert');
    return data === true;
  }

  return {
    getStorageUsageBytes,
    listPurgeableSubmissions,
    markFilesPurged,
    claimAlert,
    insertSubmission,
    insertFiles,
    deleteSubmission,
    findSubmissionWithFiles,
    updateFile,
    updateSubmissionStatus,
  };
}

module.exports = { createSubmissionsRepository };
