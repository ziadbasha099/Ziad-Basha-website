/** Language-independent values: addresses, stacks and contact links. */
import type { ContactLink } from './types';

export const EMAIL = 'ziadbasha.work@gmail.com';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/ziad-basha-b34b5735a';
export const QABILAH_URL = 'https://qabilah.com/profile/ziadbasha/professional-profile';
export const GITHUB_URL = 'https://github.com/ziadbasha099';
export const FACEBOOK_URL = 'https://www.facebook.com/share/1bwSuk9KUU/';
export const TIKTOK_URL = 'https://vm.tiktok.com/ZS9SXktWSpsrh-JXEkh/';

export const WEB_STACK = ['HTML', 'CSS', 'JavaScript'] as const;
export const WEB_3D_STACK = [...WEB_STACK, 'Three.js'] as const;

export const PHOTO_URL = '../ziadbasha_logo.jpg';

interface Names { email: string; person: string }

/** Contact rows; only the e-mail label and the person's name depend on the language. */
export function buildContacts({ email, person }: Names): ContactLink[] {
  const link = (label: string, handle: string, url: string): ContactLink => ({ label, handle, url, copyValue: url });
  return [
    { label: email, handle: EMAIL, url: `mailto:${EMAIL}`, copyValue: EMAIL },
    link('GitHub', 'ziadbasha099', GITHUB_URL),
    link('LinkedIn', person, LINKEDIN_URL),
    link('Qabilah', 'ziadbasha', QABILAH_URL),
    link('Facebook', person, FACEBOOK_URL),
    link('TikTok', person, TIKTOK_URL),
  ];
}
