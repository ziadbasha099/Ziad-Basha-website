/** English content, same structure and project order as portfolio.ts. */
import { buildContacts, EMAIL, GITHUB_URL, PHOTO_URL, WEB_3D_STACK, WEB_STACK } from './shared';
import type { Portfolio, Project } from './types';

const PROJECTS: readonly Project[] = [
  {
    title: 'Moswada Edu', category: 'Educational website / web app',
    description: 'A simple, fast interactive educational site, and my first one from idea to launch.',
    problem: 'YouTube algorithms distract students, who also lose time searching for summaries and study sites.',
    solution: ['A place to add your own videos and watch them directly.', 'An organised, free library of summaries and study sites.'],
    url: 'https://moswada-edu.vercel.app/', tools: [...WEB_STACK, 'Firebase'], codeUrl: `${GITHUB_URL}/moswada-edu`,
  },
  {
    title: 'Taif - Color palettes', category: 'Design tool / web app',
    description: 'Pick design colors with the 60-30-10 rule, preview them and copy the codes in one click.',
    problem: 'Choosing harmonious colors is hard, and results often look crowded or unbalanced.',
    solution: ['Palettes with the 60-30-10 distribution rule.', 'Preview images and one-click color code copying.'],
    url: 'https://color-palettes-seven.vercel.app/', tools: WEB_STACK, codeUrl: `${GITHUB_URL}/Color-palettes`,
  },
  {
    title: 'Grand Egyptian Museum', category: 'Informational page',
    description: 'A site showcasing information and artifacts from the Grand Egyptian Museum.',
    problem: 'It is hard to get a quick, organised overview of the museum collections in one place.',
    solution: ['Key facts about the museum and its collections.', 'Light, fast browsing on any device.'],
    url: 'https://grand-egyptian-museum-website-zb.vercel.app/', tools: WEB_STACK,
  },
  {
    title: 'Nitro Headphone', category: '3D headphone store',
    description: 'A modern 3D website for a headphone company.',
    problem: 'Traditional headphone pages are static and hide the design details.',
    solution: ['A 3D showcase of the design and identity.', 'A modern presentation that makes the product stand out.'],
    url: 'https://nitro-headphone.vercel.app/', tools: WEB_3D_STACK,
  },
  {
    title: 'Airline website', category: '3D website',
    description: 'A 3D website for an Egyptian airline.',
    problem: 'Conventional pages feel less inspiring than the spirit of travel.',
    solution: ['A 3D visual experience with a distinctive character.', 'A responsive design that conveys the identity quickly.'],
    url: 'https://halcyon-air-website.vercel.app/', tools: WEB_3D_STACK,
  },
  {
    title: 'Rose perfume website', category: '3D website',
    description: 'An interactive 3D perfume website.',
    problem: 'Static photos do not convey the shape and details of a perfume bottle.',
    solution: ['Rotate the bottle in 3D to inspect it up close.', 'An interactive interface that makes browsing engaging.'],
    url: 'https://rose-parfum-3d-zb.vercel.app/', tools: WEB_3D_STACK,
  },
];

export const portfolioEn: Portfolio = {
  name: 'Ziad Basha',
  role: 'Full Stack Web Developer',
  photoUrl: PHOTO_URL,
  availability: 'Available for new projects',
  about: 'I design and build websites that turn ideas into clear, fast digital experiences. Good design needs no explanation.',
  facts: [
    { label: 'Experience', value: '2+ years' },
    { label: 'Projects', value: '5+' },
    { label: 'Clients', value: '3' },
  ],
  milestones: [
    { title: 'First published project', detail: 'Moswada Edu, from idea to launch' },
    { title: 'A tool for designers', detail: 'Taif color palettes' },
    { title: '3D experiences', detail: 'Nitro, the airline and the perfume site' },
  ],
  skillGroups: [
    { title: 'Frontend', skills: ['HTML / CSS', 'JavaScript', 'Three.js', 'UI / UX'] },
    { title: 'Backend', skills: ['Python', 'Firebase'] },
    { title: 'AI', skills: ['Claude', 'Google Stitch'] },
    { title: 'Tools', skills: ['Git / GitHub', 'Vercel'] },
  ],
  projects: PROJECTS,
  email: EMAIL,
  contactTitle: "Let's start your project",
  contactNote: 'Copy what you need, or message me from here.',
  contacts: buildContacts({ email: 'Email', person: 'Ziad Basha' }),
};
