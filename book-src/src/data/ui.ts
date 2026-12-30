/** Interface labels (not personal content) in both languages. */

const ar = {
  documentTitle: 'دفتر المطوّر — زياد باشا',
  switchTo: 'EN', switchLabel: 'Switch to English',
  firstExperience: 'التجربة الأولى', backToSite: 'العودة إلى الموقع', close: 'إغلاق',
  bookTitle: 'دفتر المطوّر', openHint: 'اسحب أو اضغط لفتح الدفتر', thanks: 'شكرًا لزيارتك',
  tabs: { about: 'نبذة', skills: 'المهارات', projects: 'المشاريع', contact: 'تواصل' },
  sections: 'أقسام الدفتر', previous: 'الصفحة السابقة', next: 'الصفحة التالية', sound: 'صوت التقليب',
  aboutKicker: '01 · من أنا', skillsKicker: '02 · الأدوات', skillsTitle: 'المهارات',
  projectsKicker: '03 · أعمال مختارة', projectsTitle: 'المشاريع', projectsHint: 'اضغط على أي مشروع للمعاينة',
  contactKicker: '04 · تواصل', notesKicker: 'ملاحظات', notesTitle: 'الصفحة التالية لك', notesText: 'هذه الصفحة محجوزة لمشروعك القادم.',
  copy: 'نسخ', copied: 'تم ✓', copyFailed: 'تعذّر',
  problem: 'المشكلة', solution: 'الحل', tools: 'التقنيات', demo: 'معاينة حيّة ↗', code: 'الكود على GitHub',
  postcard: 'تحيات من مصر ✈', hello: 'مرحبًا، أنا',
  sendMessage: 'أرسل رسالة', nameLabel: 'الاسم', emailLabel: 'البريد الإلكتروني', messageLabel: 'رسالتك',
  problems: { name: 'اكتب اسمك من فضلك.', email: 'اكتب بريدًا إلكترونيًا صحيحًا.', message: 'اكتب رسالتك من فضلك.' },
  send: 'إرسال', sending: 'جارٍ الإرسال…', sentTitle: 'وصلت رسالتك ✓', sentText: 'شكرًا لك، سأرد عليك على بريدك في أقرب وقت.',
  sendFailed: 'تعذّر الإرسال من الموقع.', rateLimited: 'محاولات كثيرة، حاول بعد قليل.', useMailApp: 'أرسلها من تطبيق البريد',
};

export type UiText = typeof ar;

const en: UiText = {
  documentTitle: 'Developer Passport — Ziad Basha',
  switchTo: 'AR', switchLabel: 'التبديل إلى العربية',
  firstExperience: 'Experience one', backToSite: 'Back to the site', close: 'Close',
  bookTitle: 'Developer Passport', openHint: 'Swipe or tap to open', thanks: 'Thanks for visiting',
  tabs: { about: 'About', skills: 'Skills', projects: 'Work', contact: 'Contact' },
  sections: 'Book sections', previous: 'Previous page', next: 'Next page', sound: 'Page turn sound',
  aboutKicker: '01 · About me', skillsKicker: '02 · Toolkit', skillsTitle: 'Skills',
  projectsKicker: '03 · Selected work', projectsTitle: 'Projects', projectsHint: 'Tap a project to preview it',
  contactKicker: '04 · Contact', notesKicker: 'Notes', notesTitle: 'The next page is yours', notesText: 'This page is reserved for your next project.',
  copy: 'Copy', copied: 'Done ✓', copyFailed: 'Failed',
  problem: 'The problem', solution: 'The solution', tools: 'Technologies', demo: 'Live demo ↗', code: 'Code on GitHub',
  postcard: 'Greetings from Egypt ✈', hello: "Hello, I'm",
  sendMessage: 'Send a message', nameLabel: 'Name', emailLabel: 'Email', messageLabel: 'Your message',
  problems: { name: 'Please enter your name.', email: 'Please enter a valid email.', message: 'Please write your message.' },
  send: 'Send', sending: 'Sending…', sentTitle: 'Message sent ✓', sentText: "Thank you, I'll reply to your email soon.",
  sendFailed: "Couldn't send from the site.", rateLimited: 'Too many attempts, try again later.', useMailApp: 'Send it from your mail app',
};

export const uiText = { ar, en };
