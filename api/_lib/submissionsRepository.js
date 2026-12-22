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

  return {
    insertSubmission,
    insertFiles,
    deleteSubmission,
    findSubmissionWithFiles,
    updateFile,
    updateSubmissionStatus,
  };
}

module.exports = { createSubmissionsRepository };
