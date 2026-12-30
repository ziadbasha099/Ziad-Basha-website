/**
 * All personal content of the book. Edit this file, then run `npm run build`.
 * Source: the live site (index.html and app.js).
 */

export interface Stat { value: string; label: string }
export interface Project {
  title: string;
  category: string;
  url: string;
  tools: readonly string[];
  codeUrl?: string;
}
export interface ContactLink { label: string; handle: string; url: string }
export interface Portfolio {
  name: string;
  role: string;
  availability: string;
  about: readonly string[];
  stats: readonly Stat[];
  skills: readonly string[];
  projects: readonly Project[];
  contactTitle: string;
  contactNote: string;
  contacts: readonly ContactLink[];
}

const WEB_STACK = ['HTML', 'CSS', 'JavaScript'] as const;
const WEB_3D_STACK = [...WEB_STACK, 'Three.js'] as const;

export const portfolio: Portfolio = {
  name: 'زياد باشا',
  role: 'مطوّر ويب Full Stack',
  availability: 'متاح لمشاريع جديدة',
  about: [
    'مصمم ومطوّر مواقع إلكترونية، أحوّل الأفكار إلى تجارب رقمية واضحة وسريعة الاستجابة.',
    'أومن بأن التصميم الجيد هو الذي يُفهم دون شرح.',
  ],
  stats: [
    { value: '+2', label: 'سنوات خبرة' },
    { value: '+5', label: 'مشروع مُنجز' },
    { value: '3', label: 'عميل سعيد' },
  ],
  skills: ['HTML / CSS', 'JavaScript', 'Python', 'Firebase', 'UI / UX', '3D Websites', 'Claude', 'Google Stitch'],
  projects: [
    { title: 'موقع مسودة التعليمي', category: 'موقع تعليمي / تطبيق ويب', url: 'https://moswada-edu.vercel.app/', tools: [...WEB_STACK, 'Firebase'], codeUrl: 'https://github.com/ziadbasha099/moswada-edu' },
    { title: 'طيف للألوان', category: 'أداة تصميم / تطبيق ويب', url: 'https://color-palettes-seven.vercel.app/', tools: WEB_STACK, codeUrl: 'https://github.com/ziadbasha099/Color-palettes' },
    { title: 'المتحف المصري الكبير', category: 'صفحة تعريفية', url: 'https://grand-egyptian-museum-website-zb.vercel.app/', tools: WEB_STACK },
    { title: 'موقع نيترو', category: 'متجر سماعات ثلاثي الأبعاد', url: 'https://nitro-headphone.vercel.app/', tools: WEB_3D_STACK },
    { title: 'موقع شركة طيران', category: 'موقع ثلاثي الأبعاد', url: 'https://halcyon-air-website.vercel.app/', tools: WEB_3D_STACK },
    { title: 'موقع عطور', category: 'موقع ثلاثي الأبعاد', url: 'https://rose-parfum-3d-zb.vercel.app/', tools: WEB_3D_STACK },
  ],
  contactTitle: 'هل لديك مشروع في ذهنك؟',
  contactNote: 'راسلني وأخبرني عن فكرتك، ودعني أحوّلها إلى موقع حقيقي.',
  contacts: [
    { label: 'البريد', handle: 'ziadbasha.work@gmail.com', url: 'mailto:ziadbasha.work@gmail.com' },
    { label: 'GitHub', handle: 'ziadbasha099', url: 'https://github.com/ziadbasha099' },
    { label: 'LinkedIn', handle: 'Ziad Basha', url: 'https://www.linkedin.com/in/ziad-basha-b34b5735a' },
    { label: 'Qabilah', handle: 'ziadbasha', url: 'https://qabilah.com/profile/ziadbasha/professional-profile' },
    { label: 'Facebook', handle: 'Ziad Basha', url: 'https://www.facebook.com/share/1bwSuk9KUU/' },
    { label: 'TikTok', handle: 'Ziad Basha', url: 'https://vm.tiktok.com/ZS9SXktWSpsrh-JXEkh/' },
  ],
};
