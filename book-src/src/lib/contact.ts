/** Validation and sending of the contact message (server: api/contact.js). */
import { logger } from './logger';

const CONTACT_ENDPOINT = '/api/contact';
const REQUEST_TIMEOUT_MS = 20_000;
const HTTP_TOO_MANY_REQUESTS = 429;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Keep in sync with api/_lib/contactHandler.js. */
export const CONTACT_LIMITS = { name: 100, email: 254, message: 2000 } as const;

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  honeypot: string;
  startedAt: number;
}

export type SendResult = 'sent' | 'rate_limited' | 'failed';

export type ContactProblem = 'name' | 'email' | 'message';

/** Returns the first invalid field, or null when the message can be sent. */
export function findContactProblem({ name, email, message }: ContactMessage): ContactProblem | null {
  if (!name.trim()) return 'name';
  if (!EMAIL_PATTERN.test(email.trim())) return 'email';
  if (!message.trim()) return 'message';
  return null;
}

/** Prefilled e-mail used when the server cannot send. */
export function buildMailtoLink(to: string, { name, message }: ContactMessage): string {
  const subject = encodeURIComponent(name.trim());
  return `mailto:${to}?subject=${subject}&body=${encodeURIComponent(message.trim())}`;
}

export async function sendContactMessage(payload: ContactMessage, request: typeof fetch = fetch): Promise<SendResult> {
  try {
    const response = await request(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (response.ok) return 'sent';
    logger.error(`Contact message rejected with status ${response.status}`);
    return response.status === HTTP_TOO_MANY_REQUESTS ? 'rate_limited' : 'failed';
  } catch (error) {
    logger.error('Contact message could not be sent', error);
    return 'failed';
  }
}
