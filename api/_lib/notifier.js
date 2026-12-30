'use strict';

/**
 * notifier.js — e-mails the site owner when a submission is accepted.
 * Plain-text only (no HTML), so visitor-supplied text can never inject markup
 * or links into the owner's mailbox. Sending NEVER breaks a submission:
 * failures are logged and swallowed.
 */

const DASHBOARD_BASE_URL = 'https://supabase.com/dashboard/project';
const MAX_SUBJECT_NAME_LENGTH = 60;
const LINE_BREAKS_PATTERN = /[\r\n\u2028\u2029]+/g;

/**
 * Direct link to the submission row in the Supabase Table Editor
 * (falls back to the generic editor when the table id is unknown).
 * @param {{projectRef: string, tableId: string | null, submissionId: string}} params
 * @returns {string} URL.
 * @example buildSubmissionLink({ projectRef: 'abc', tableId: '123', submissionId: 'u1' });
 */
function buildSubmissionLink({ projectRef, tableId, submissionId }) {
  const editorUrl = `${DASHBOARD_BASE_URL}/${projectRef}/editor`;
  if (!tableId) return editorUrl;
  const filter = encodeURIComponent(`id:eq:${submissionId}`);
  return `${editorUrl}/${encodeURIComponent(tableId)}?schema=public&filter=${filter}`;
}

/**
 * @param {string} value Untrusted text.
 * @returns {string} Single line, bounded length (safe for a mail header).
 */
function toSingleLine(value) {
  return String(value).replace(LINE_BREAKS_PATTERN, ' ').trim().slice(0, MAX_SUBJECT_NAME_LENGTH);
}

/**
 * @param {{ownerName: string, ownerEmail: string, link: string}} details Submission summary.
 * @returns {{subject: string, text: string}} Mail content.
 */
function buildMessage({ ownerName, ownerEmail, link }) {
  return {
    subject: `طلب مشروع جديد من ${toSingleLine(ownerName)}`,
    text: [
      'وصلك طلب مشروع جديد من الموقع.',
      '',
      `الاسم: ${ownerName}`,
      `البريد: ${ownerEmail}`,
      '',
      'كل البيانات والملفات على Supabase:',
      link,
    ].join('\n'),
  };
}

/**
 * @param {object} params
 * @param {{sendMail: Function}} params.transporter Nodemailer transport (injectable for tests).
 * @param {string} params.from Sender address (the Gmail account).
 * @param {string} params.to Recipient address.
 * @param {string} params.projectRef Supabase project ref (for the link).
 * @param {string | null} params.tableId Table id (for a direct row link).
 * @param {{warn: Function, info: Function}} params.logger Logger.
 * @returns {{notifySubmission: (details: {submissionId: string, ownerName: string, ownerEmail: string}) => Promise<void>}}
 */
function createEmailNotifier({ transporter, from, to, projectRef, tableId, logger }) {
  /** Sends the alert; never throws. */
  async function notifySubmission({ submissionId, ownerName, ownerEmail }) {
    const link = buildSubmissionLink({ projectRef, tableId, submissionId });
    try {
      await transporter.sendMail({ from, to, ...buildMessage({ ownerName, ownerEmail, link }) });
      logger.info('notification sent', { submissionId });
    } catch (error) {
      logger.warn('notification failed', { submissionId, detail: error.message });
    }
  }

  /**
   * Sends a free-form alert to the owner (storage warnings etc.); never throws.
   * @param {{subject: string, text: string}} message Plain-text mail.
   */
  async function notifyOwner({ subject, text }) {
    try {
      await transporter.sendMail({ from, to, subject, text });
      logger.info('owner alert sent', { subject });
    } catch (error) {
      logger.warn('owner alert failed', { subject, detail: error.message });
    }
  }

  /**
   * Forwards a visitor's message. Unlike the alerts above it THROWS on failure,
   * so the visitor is never told that a lost message was sent.
   * @param {{name: string, email: string, message: string}} contact Validated input.
   */
  async function sendContactMessage({ name, email, message }) {
    await transporter.sendMail({
      from,
      to,
      replyTo: email,
      subject: `رسالة من الموقع: ${toSingleLine(name)}`,
      text: [`الاسم: ${name}`, `البريد: ${email}`, '', message].join('\n'),
    });
    logger.info('contact message sent');
  }

  return { notifySubmission, notifyOwner, sendContactMessage };
}

/** Used when notifications are not configured. */
const disabledNotifier = Object.freeze({ async notifySubmission() {}, async notifyOwner() {} });

module.exports = { createEmailNotifier, disabledNotifier, buildSubmissionLink, buildMessage };
