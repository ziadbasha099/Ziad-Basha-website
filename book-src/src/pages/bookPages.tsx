/** The ordered list of pages and the sections the tabs jump to. */
import type { ReactElement } from 'react';
import { portfolio } from '../data/portfolio';
import { chunk } from '../lib/geometry';
import { BackCover, FrontCover } from './Covers';
import { AboutPage, ContactPage, NotesPage, ProjectsPage, SkillsPage } from './Sections';

const PROJECTS_PER_PAGE = 3;

export interface BookPage {
  id: string;
  isCover: boolean;
  content: ReactElement;
  /** Set on the first page of a section; becomes a navigation tab. */
  tab?: string;
}

function projectPages(): BookPage[] {
  const groups = chunk(portfolio.projects, PROJECTS_PER_PAGE);
  return groups.map((projects, index) => ({
    id: `projects-${index + 1}`,
    isCover: false,
    tab: index === 0 ? 'المشاريع' : undefined,
    content: <ProjectsPage projects={projects} part={index + 1} partCount={groups.length} />,
  }));
}

/** Extra page that keeps the back cover alone when the inner page count is odd. */
function padToSpreads(inner: BookPage[]): BookPage[] {
  if (inner.length % 2 === 0) return inner;
  return [...inner, { id: 'notes', isCover: false, content: <NotesPage /> }];
}

const inner: BookPage[] = [
  { id: 'about', isCover: false, tab: 'نبذة', content: <AboutPage /> },
  { id: 'skills', isCover: false, tab: 'المهارات', content: <SkillsPage /> },
  ...projectPages(),
  { id: 'contact', isCover: false, tab: 'تواصل', content: <ContactPage /> },
];

export const bookPages: readonly BookPage[] = [
  { id: 'cover', isCover: true, tab: 'الغلاف', content: <FrontCover /> },
  ...padToSpreads(inner),
  { id: 'back', isCover: true, content: <BackCover /> },
];
