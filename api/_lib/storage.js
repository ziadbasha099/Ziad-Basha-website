'use strict';

/**
 * storage.js — thin wrapper over Supabase Storage for the private bucket.
 * All calls use the service-role client (server only).
 */

/**
 * @param {import('@supabase/supabase-js').SupabaseClient} supabase Service-role client.
 * @param {string} bucketName Private bucket id.
 * @returns {{
 *   createSignedUpload: (path: string) => Promise<{signedUrl: string, token: string}>,
 *   downloadObject: (path: string) => Promise<Buffer>,
 *   removeObjects: (paths: string[]) => Promise<void>
 * }}
 */
function createStorageGateway(supabase, bucketName) {
  const bucket = () => supabase.storage.from(bucketName);

  /**
   * Issues a one-time upload URL for exactly this path (valid ~2 hours).
   * @param {string} path Server-generated object path.
   */
  async function createSignedUpload(path) {
    const { data, error } = await bucket().createSignedUploadUrl(path);
    if (error) throw new Error(`Signed upload URL failed: ${error.message}`);
    return { signedUrl: data.signedUrl, token: data.token };
  }

  /**
   * Downloads an object fully into memory (≤ 25 MB by bucket limit).
   * @param {string} path Object path.
   * @returns {Promise<Buffer>}
   */
  async function downloadObject(path) {
    const { data, error } = await bucket().download(path);
    if (error) throw new Error(`Download failed: ${error.message}`);
    return Buffer.from(await data.arrayBuffer());
  }

  /**
   * Deletes objects; missing objects are ignored.
   * @param {string[]} paths Object paths.
   */
  async function removeObjects(paths) {
    if (paths.length === 0) return;
    const { error } = await bucket().remove(paths);
    if (error) throw new Error(`Remove failed: ${error.message}`);
  }

  return { createSignedUpload, downloadObject, removeObjects };
}

module.exports = { createStorageGateway };
