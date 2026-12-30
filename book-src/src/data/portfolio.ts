/**
 * Arabic content. Edit this file and portfolio.en.ts together, then run `npm run build`.
 * Source: the live site (index.html and app.js).
 */
import { buildContacts, EMAIL, GITHUB_URL, PHOTO_URL, WEB_3D_STACK, WEB_STACK } from './shared';
import type { Portfolio, Project } from './types';

/** Same order as the main site. */
const PROJECTS: readonly Project[] = [
  {
    title: 'موقع مسودة التعليمي', category: 'موقع تعليمي / تطبيق ويب',
    description: 'موقع تعليمي تفاعلي بتصميم بسيط وسريع، وأول موقع لي من الفكرة إلى النشر.',
    problem: 'التشتت الناتج عن خوارزميات يوتيوب، وضياع وقت الطلاب في البحث عن الملخصات والمواقع التعليمية.',
    solution: ['مكان تضع فيه فيديوهاتك لمشاهدتها مباشرة.', 'مكتبة منظمة ومجانية من الملخصات والمواقع التعليمية.'],
    url: 'https://moswada-edu.vercel.app/', tools: [...WEB_STACK, 'Firebase'], codeUrl: `${GITHUB_URL}/moswada-edu`,
  },
  {
    title: 'طيف للألوان', category: 'أداة تصميم / تطبيق ويب',
    description: 'موقع يساعدك على اختيار ألوان تصاميمك بقاعدة التوزيع ٦٠٪ و٣٠٪ و١٠٪ مع صور معاينة ونسخ الأكواد.',
    problem: 'اختيار ألوان متناسقة أمر صعب على كثيرين، وغالبًا تبدو النتيجة مزدحمة أو غير متوازنة.',
    solution: ['لوحات ألوان مع قاعدة ٦٠/٣٠/١٠ لتحقيق توازن بصري.', 'صور معاينة داخل التصميم مع نسخ أكواد الألوان بنقرة.'],
    url: 'https://color-palettes-seven.vercel.app/', tools: WEB_STACK, codeUrl: `${GITHUB_URL}/Color-palettes`,
  },
  {
    title: 'المتحف المصري الكبير', category: 'صفحة تعريفية',
    description: 'موقع تعريفي يعرض بعض المعلومات والآثار في المتحف المصري الكبير.',
    problem: 'صعوبة الحصول على لمحة سريعة ومنظمة عن أبرز مقتنيات المتحف في مكان واحد بسيط.',
    solution: ['استعراض أبرز المعلومات حول المتحف ومقتنياته.', 'تجربة تصفح خفيفة وسريعة على مختلف الأجهزة.'],
    url: 'https://grand-egyptian-museum-website-zb.vercel.app/', tools: WEB_STACK,
  },
  {
    title: 'موقع نيترو', category: 'متجر سماعات ثلاثي الأبعاد',
    description: 'موقع عصري ثلاثي الأبعاد لشركة سماعات رأس.',
    problem: 'صفحات سماعات الرأس التقليدية جامدة ولا تبرز تفاصيل التصميم.',
    solution: ['إبراز تصميم السماعات وهويتها بعرض ثلاثي الأبعاد.', 'عرض عصري يقدّم المنتج بشكل جذاب.'],
    url: 'https://nitro-headphone.vercel.app/', tools: WEB_3D_STACK,
  },
  {
    title: 'موقع شركة طيران', category: 'موقع ثلاثي الأبعاد',
    description: 'موقع ثلاثي الأبعاد لشركة طيران مصرية.',
    problem: 'الصفحات التقليدية تجعل تصفح هوية شركة طيران أقل إلهامًا من طبيعة السفر.',
    solution: ['تجربة بصرية ثلاثية الأبعاد تمنح الموقع طابعًا مميزًا.', 'تصميم متجاوب يوضح هوية المشروع بسرعة.'],
    url: 'https://halcyon-air-website.vercel.app/', tools: WEB_3D_STACK,
  },
  {
    title: 'موقع عطور', category: 'موقع ثلاثي الأبعاد',
    description: 'موقع عطور تفاعلي ثلاثي الأبعاد.',
    problem: 'الصور الثابتة لا تنقل إحساسًا حقيقيًا بشكل زجاجة العطر وتفاصيلها.',
    solution: ['تدوير العطر ثلاثي الأبعاد لتفقد التفاصيل عن قرب.', 'واجهة تفاعلية تجعل استعراض المنتج أكثر جاذبية.'],
    url: 'https://rose-parfum-3d-zb.vercel.app/', tools: WEB_3D_STACK,
  },
];

export const portfolioAr: Portfolio = {
  name: 'زياد باشا',
  role: 'مطوّر ويب Full Stack',
  photoUrl: PHOTO_URL,
  availability: 'متاح لمشاريع جديدة',
  about: 'أصمم وأطوّر مواقع تحوّل الأفكار إلى تجارب رقمية واضحة وسريعة. التصميم الجيد يُفهم دون شرح.',
  facts: [
    { label: 'الخبرة', value: '+2 سنوات' },
    { label: 'المشاريع', value: '+5' },
    { label: 'العملاء', value: '3' },
  ],
  milestones: [
    { title: 'أول مشروع منشور', detail: 'مسودة التعليمي، من الفكرة إلى النشر' },
    { title: 'أداة للمصممين', detail: 'طيف للألوان' },
    { title: 'تجارب ثلاثية الأبعاد', detail: 'نيترو وشركة الطيران والعطور' },
  ],
  skillGroups: [
    { title: 'Frontend', skills: ['HTML / CSS', 'JavaScript', 'Three.js', 'UI / UX'] },
    { title: 'Backend', skills: ['Python', 'Firebase'] },
    { title: 'AI', skills: ['Claude', 'Google Stitch'] },
    { title: 'Tools', skills: ['Git / GitHub', 'Vercel'] },
  ],
  projects: PROJECTS,
  email: EMAIL,
  contactTitle: 'لنبدأ مشروعك',
  contactNote: 'انسخ ما تحتاجه، أو أرسل لي رسالة من هنا.',
  contacts: buildContacts({ email: 'البريد', person: 'Ziad Basha' }),
};
