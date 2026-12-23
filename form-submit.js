/**
 * form-submit.js — sends the project-data form through our protected API.
 *
 * Flow (all background requests, no page navigation):
 *   1. POST /api/submit   → server checks Turnstile + rate limit + fields and
 *                           answers with one-time signed upload URLs.
 *   2. PUT  <signed url>  → each file goes straight to a private Supabase bucket
 *                           (Vercel functions cap request bodies at 4.5 MB).
 *   3. POST /api/finalize → server inspects the files (magic bytes + VirusTotal)
 *                           and accepts or rejects the submission.
 *
 * Load it AFTER app.js: app.js validates the custom select first and calls
 * preventDefault() when invalid; this handler then skips the request.
 * Pages without .pd-form are left untouched.
 * Client-side checks here are only for friendly errors; the server re-checks everything.
 */
(() => {
  'use strict';

  /* ---------- Constants ---------- */
  const LOG_PREFIX = '[form-submit]';
  const SUBMIT_ENDPOINT = '/api/submit';
  const FINALIZE_ENDPOINT = '/api/finalize';
  const API_TIMEOUT_MS = 90000; // finalize may wait for the antivirus scan
  const UPLOAD_TIMEOUT_MS = 180000;
  const UPLOAD_CACHE_CONTROL_SECONDS = '3600';
  const BYTES_PER_MEGABYTE = 1024 * 1024;
  const MAX_FILE_BYTES = 25 * BYTES_PER_MEGABYTE; // keep in sync with api/_lib/constants.js
  const MAX_TOTAL_BYTES = 50 * BYTES_PER_MEGABYTE;
  const MAX_EXTENSION_LENGTH = 5;
  const DISABLED_OPACITY = '.6';
  const ALLOWED_EXTENSIONS = Object.freeze([
    'png', 'jpg', 'jpeg', 'webp', 'gif', 'pdf', 'mp4', 'mov', 'webm', 'txt', 'md', 'fig',
  ]);

  const SELECTORS = Object.freeze({
    form: '.pd-form',
    submitButton: '.pd-submit',
    errorMessages: '.pd-form-error',
    successPanel: '.pd-success',
    honeypot: '[name="hp_contact_url"]',
    turnstileToken: '[name="cf-turnstile-response"]',
    noneToggle: '.none-toggle',
    pageTypeRadio: 'input[name="نمط الموقع"]:checked',
  });

  /** Text inputs → API field names. */
  const TEXT_FIELD_IDS = Object.freeze({
    ownerName: 'ownerName',
    ownerEmail: 'ownerEmail',
    ownerPhone: 'ownerPhone',
    projectName: 'projectName',
    siteType: 'typeValue',
    pagesCount: 'pagesInput',
    otherDetails: 'otherDetails',
  });

  /** Upload slots: API key → file input id. */
  const FILE_INPUT_IDS = Object.freeze({
    logo: 'logoFile',
    colors: 'colorsFile',
    videos: 'videosFile',
    figma: 'figmaFile',
    content: 'contentFile',
  });

  /** Server error code → which hidden <p class="pd-form-error" data-error-code> to show. */
  const ERROR_CODE_TO_MESSAGE = Object.freeze({
    rate_limited: 'rate',
    captcha_failed: 'captcha',
    captcha_unavailable: 'captcha',
    file_rejected: 'file',
    invalid_file: 'file',
    storage_full: 'full',
  });
  const DEFAULT_ERROR_MESSAGE = 'generic';

  /* ---------- Errors ---------- */

  /** Error carrying the key of the message to display. */
  class FormError extends Error {
    /**
     * @param {string} messageKey Value of data-error-code to reveal.
     * @param {string} detail Developer-facing detail (console only).
     */
    constructor(messageKey, detail) {
      super(detail);
      this.name = 'FormError';
      this.messageKey = messageKey;
    }
  }

  /* ---------- Pure helpers (unit-tested) ---------- */

  /**
   * @param {string} fileName File name chosen by the user.
   * @returns {string} Lowercase extension without dot ("" if unusable).
   * @example getFileExtension('Logo.PNG'); // "png"
   */
  function getFileExtension(fileName) {
    const lastDotIndex = String(fileName).lastIndexOf('.');
    if (lastDotIndex < 0) return '';
    const extension = fileName.slice(lastDotIndex + 1).toLowerCase();
    return /^[a-z0-9]+$/.test(extension) && extension.length <= MAX_EXTENSION_LENGTH ? extension : '';
  }

  /**
   * Friendly pre-check of the chosen files (the server enforces the real rules).
   * @param {Array<{name: string, size: number}>} files Selected files.
   * @returns {boolean} True when type, size and total size look acceptable.
   */
  function areFilesAcceptable(files) {
    const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
    const isEachValid = files.every((file) => (
      ALLOWED_EXTENSIONS.includes(getFileExtension(file.name))
      && file.size > 0
      && file.size <= MAX_FILE_BYTES
    ));
    return isEachValid && totalBytes <= MAX_TOTAL_BYTES;
  }

  /**
   * Builds the JSON body for /api/submit.
   * @param {object} params
   * @param {Record<string, string>} params.fields Text values keyed by API field.
   * @param {Array<{fieldKey: string, name: string, size: number}>} params.files File descriptors.
   * @param {string[]} params.noFileFields Slots where "none" is ticked.
   * @param {string} params.turnstileToken Captcha token.
   * @param {string} params.honeypot Honeypot value (must be empty for humans).
   * @param {number} params.startedAt Epoch ms when the page was opened.
   * @returns {object} Request body.
   */
  function buildSubmitBody({ fields, files, noFileFields, turnstileToken, honeypot, startedAt }) {
    return { fields, files, noFileFields, turnstileToken, honeypot, startedAt };
  }

  /**
   * Maps an API failure to the message key to display.
   * @param {unknown} payload Parsed error JSON from the API.
   * @returns {string} Message key.
   */
  function getMessageKeyForApiError(payload) {
    return ERROR_CODE_TO_MESSAGE[payload?.code] ?? DEFAULT_ERROR_MESSAGE;
  }

  /* ---------- Form reading ---------- */

  /** @param {string} elementId Input id. @returns {string} Current value. */
  function readValue(elementId) {
    const element = document.getElementById(elementId);
    return element ? String(element.value ?? '') : '';
  }

  /** @param {HTMLFormElement} form Form. @returns {Record<string, string>} API text fields. */
  function readTextFields(form) {
    const fields = {};
    for (const [apiName, elementId] of Object.entries(TEXT_FIELD_IDS)) {
      fields[apiName] = readValue(elementId);
    }
    fields.siteStyle = form.querySelector(SELECTORS.pageTypeRadio)?.value ?? '';
    return fields;
  }

  /**
   * @returns {Array<{fieldKey: string, file: File}>} Slots that have a file selected
   * (disabled inputs — "none" ticked — are skipped).
   */
  function readSelectedFiles() {
    return Object.entries(FILE_INPUT_IDS)
      .map(([fieldKey, inputId]) => ({ fieldKey, input: document.getElementById(inputId) }))
      .filter(({ input }) => input && !input.disabled && input.files && input.files.length > 0)
      .map(({ fieldKey, input }) => ({ fieldKey, file: input.files[0] }));
  }

  /** @param {HTMLFormElement} form Form. @returns {string[]} Slots whose "none" box is ticked. */
  function readNoFileFields(form) {
    const slotByInputId = Object.fromEntries(Object.entries(FILE_INPUT_IDS).map(([key, id]) => [id, key]));
    return [...form.querySelectorAll(SELECTORS.noneToggle)]
      .filter((checkbox) => checkbox.checked)
      .map((checkbox) => slotByInputId[checkbox.dataset.target])
      .filter(Boolean);
  }

  /* ---------- Network ---------- */

  /**
   * POSTs JSON to one of our API endpoints.
   * @param {string} url Endpoint.
   * @param {object} body JSON body.
   * @returns {Promise<object>} Parsed success JSON.
   * @throws {FormError} With the right message key on any failure.
   */
  async function postJson(url, body) {
    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(API_TIMEOUT_MS),
      });
    } catch (error) {
      throw new FormError(DEFAULT_ERROR_MESSAGE, `Network error calling ${url}: ${error.message}`);
    }
    const payload = await response.json().catch(() => null);
    if (!response.ok || payload?.ok !== true) {
      throw new FormError(getMessageKeyForApiError(payload), `${url} answered HTTP ${response.status} (${payload?.code ?? 'no code'})`);
    }
    return payload;
  }

  /**
   * Uploads one file to its one-time signed URL (private Supabase bucket).
   * @param {{signedUrl: string, contentType: string}} upload Slot info from /api/submit.
   * @param {File} file The chosen file.
   * @returns {Promise<void>}
   * @throws {FormError} When the upload fails.
   */
  async function uploadFile(upload, file) {
    const body = new FormData();
    body.append('cacheControl', UPLOAD_CACHE_CONTROL_SECONDS);
    body.append('', new Blob([file], { type: upload.contentType }));
    let response;
    try {
      response = await fetch(upload.signedUrl, {
        method: 'PUT',
        body,
        headers: { 'x-upsert': 'false' },
        signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
      });
    } catch (error) {
      throw new FormError(DEFAULT_ERROR_MESSAGE, `Upload network error: ${error.message}`);
    }
    if (!response.ok) throw new FormError('file', `Upload failed with HTTP ${response.status}`);
  }

  /**
   * Runs the three-step flow.
   * @param {HTMLFormElement} form The form.
   * @param {number} startedAt Epoch ms when the page opened.
   * @returns {Promise<void>}
   */
  async function sendSubmission(form, startedAt) {
    const selectedFiles = readSelectedFiles();
    if (!areFilesAcceptable(selectedFiles.map(({ file }) => file))) {
      throw new FormError('file', 'A selected file has a disallowed type or is too large');
    }
    const turnstileToken = form.querySelector(SELECTORS.turnstileToken)?.value ?? '';
    const created = await postJson(SUBMIT_ENDPOINT, buildSubmitBody({
      fields: readTextFields(form),
      files: selectedFiles.map(({ fieldKey, file }) => ({ fieldKey, name: file.name, size: file.size })),
      noFileFields: readNoFileFields(form),
      turnstileToken,
      honeypot: form.querySelector(SELECTORS.honeypot)?.value ?? '',
      startedAt,
    }));

    for (const { fieldKey, file } of selectedFiles) {
      const upload = created.uploads.find((candidate) => candidate.fieldKey === fieldKey);
      if (!upload) throw new FormError(DEFAULT_ERROR_MESSAGE, `No upload slot returned for ${fieldKey}`);
      await uploadFile(upload, file);
    }
    await postJson(FINALIZE_ENDPOINT, {
      submissionId: created.submissionId,
      finalizeToken: created.finalizeToken,
    });
  }

  /* ---------- UI state ---------- */

  /**
   * Shows exactly one error message (or none when messageKey is null).
   * @param {HTMLFormElement} form Form owning the messages.
   * @param {string | null} messageKey data-error-code to reveal.
   * @returns {void}
   */
  function showError(form, messageKey) {
    form.querySelectorAll(SELECTORS.errorMessages).forEach((element) => {
      element.hidden = element.dataset.errorCode !== messageKey;
    });
  }

  /**
   * Enables/disables the submit button (also marks the form as busy).
   * @param {HTMLFormElement} form Form owning the button.
   * @param {boolean} isBusy True while a request is in flight.
   * @returns {void}
   */
  function setBusy(form, isBusy) {
    const submitButton = form.querySelector(SELECTORS.submitButton);
    form.setAttribute('aria-busy', String(isBusy));
    if (!submitButton) return;
    submitButton.disabled = isBusy;
    submitButton.style.opacity = isBusy ? DISABLED_OPACITY : '';
  }

  /** A Turnstile token is single-use: ask for a fresh one after every attempt. */
  function resetCaptcha() {
    if (typeof window.turnstile?.reset === 'function') window.turnstile.reset();
  }

  /**
   * Swaps the form for the success panel and brings it into view.
   * @param {HTMLFormElement} form Submitted form.
   * @returns {void}
   */
  function showSuccess(form) {
    const successPanel = document.querySelector(SELECTORS.successPanel);
    if (!successPanel) return;
    form.hidden = true;
    successPanel.hidden = false;
    successPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /**
   * Creates the submit handler. `startedAt` marks when the form was shown, so
   * the server can reject submissions that arrive impossibly fast.
   * @param {number} startedAt Epoch ms.
   * @returns {(event: SubmitEvent) => Promise<void>}
   */
  function createSubmitHandler(startedAt) {
    return async function handleSubmit(event) {
      if (event.defaultPrevented) return; // app.js found an invalid field
      event.preventDefault();

      const form = event.currentTarget;
      showError(form, null);
      setBusy(form, true);
      try {
        await sendSubmission(form, startedAt);
        showSuccess(form);
      } catch (error) {
        console.error(`${LOG_PREFIX} Submission failed:`, error);
        showError(form, error instanceof FormError ? error.messageKey : DEFAULT_ERROR_MESSAGE);
        setBusy(form, false);
        resetCaptcha();
      }
    };
  }

  /** Wires the form; no-op on pages without it. @returns {void} */
  function initFormSubmit() {
    const form = document.querySelector(SELECTORS.form);
    if (form) form.addEventListener('submit', createSubmitHandler(Date.now()));
  }

  if (typeof document !== 'undefined') initFormSubmit();

  // Expose pure helpers for unit tests (Node); ignored in the browser.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { getFileExtension, areFilesAcceptable, buildSubmitBody, getMessageKeyForApiError };
  }
})();
