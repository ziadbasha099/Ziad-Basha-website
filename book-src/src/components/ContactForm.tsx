/** Light contact form with a clear sending state and an e-mail fallback. */
import { useState, type FormEvent, type ReactElement } from 'react';
import { useLanguage } from '../lib/language';
import { buildMailtoLink, CONTACT_LIMITS, findContactProblem, sendContactMessage, type ContactMessage, type ContactProblem, type SendResult } from '../lib/contact';
import { Dialog } from './Dialog';

type Status = 'idle' | 'sending' | SendResult;

function Field({ name, label, type = 'text' }: { name: 'name' | 'email' | 'message'; label: string; type?: string }): ReactElement {
  const shared = { name, maxLength: CONTACT_LIMITS[name], required: true, className: 'field' };
  return (
    <label className="mt-3 block text-sm font-bold">
      {label}
      {name === 'message' ? <textarea rows={4} {...shared} /> : <input type={type} {...shared} />}
    </label>
  );
}

function readMessage(form: HTMLFormElement, startedAt: number): ContactMessage {
  const data = new FormData(form);
  const read = (key: string): string => String(data.get(key) ?? '');
  return { name: read('name'), email: read('email'), message: read('message'), honeypot: read('website'), startedAt };
}

function useContactSubmit(recipient: string) {
  const [startedAt] = useState(() => Date.now());
  const [status, setStatus] = useState<Status>('idle');
  const [problem, setProblem] = useState<ContactProblem | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const message = readMessage(event.currentTarget, startedAt);
    const found = findContactProblem(message);
    setProblem(found);
    if (found) return;
    setStatus('sending');
    setFallbackUrl(buildMailtoLink(recipient, message));
    setStatus(await sendContactMessage(message));
  };
  return { status, problem, fallbackUrl, submit };
}

export function ContactForm({ onClose }: { onClose: () => void }): ReactElement {
  const { ui, content } = useLanguage();
  const { status, problem, fallbackUrl, submit } = useContactSubmit(content.email);
  const failure = status === 'failed' ? ui.sendFailed : status === 'rate_limited' ? ui.rateLimited : null;
  if (status === 'sent') {
    return (
      <Dialog title={ui.sentTitle} onClose={onClose}>
        <p role="status">{ui.sentText}</p>
      </Dialog>
    );
  }
  return (
    <Dialog title={ui.sendMessage} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Field name="name" label={ui.nameLabel} />
        <Field name="email" label={ui.emailLabel} type="email" />
        <Field name="message" label={ui.messageLabel} />
        {/* Honeypot: hidden from people, tempting to bots. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        {problem && <p role="alert" className="mt-2 text-sm font-bold text-[#b3261e]">{ui.problems[problem]}</p>}
        {failure && (
          <p role="alert" className="mt-2 text-sm font-bold text-[#b3261e]">
            {failure} <a className="underline" href={fallbackUrl}>{ui.useMailApp}</a>
          </p>
        )}
        <button type="submit" className="primary-button mt-4 w-full" disabled={status === 'sending'}>
          {status === 'sending' ? ui.sending : ui.send}
        </button>
      </form>
    </Dialog>
  );
}
