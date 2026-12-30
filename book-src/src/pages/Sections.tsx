/** The four content sections: about, skills, projects and contact. */
import type { ReactElement } from 'react';
import { portfolio, type ContactLink, type Project } from '../data/portfolio';
import { PageFrame } from './PageFrame';

const EXTERNAL_LINK = { target: '_blank', rel: 'noopener noreferrer' } as const;

export function AboutPage(): ReactElement {
  return (
    <PageFrame kicker="01 · من أنا" title={portfolio.name}>
      <p className="font-bold text-[#24397a]">{portfolio.role}</p>
      {portfolio.about.map((paragraph) => <p key={paragraph} className="text-[0.95em] leading-relaxed">{paragraph}</p>)}
      <ul className="mt-auto grid grid-cols-3 gap-[0.5em] text-center">
        {portfolio.stats.map((stat) => (
          <li key={stat.label} className="rounded-[0.6em] border-2 border-[#3d55b8]/30 py-[0.5em]">
            <b className="block text-[1.5em] font-black text-[#3d55b8]" dir="ltr">{stat.value}</b>
            <span className="text-[0.72em]">{stat.label}</span>
          </li>
        ))}
      </ul>
      <p className="self-start rounded-full bg-[#2f8f5b]/15 px-[1em] py-[0.3em] text-[0.8em] font-bold text-[#1f6b42]">
        ● {portfolio.availability}
      </p>
    </PageFrame>
  );
}

export function SkillsPage(): ReactElement {
  return (
    <PageFrame kicker="02 · الأدوات" title="المهارات">
      <ul className="grid grid-cols-2 gap-[0.7em]">
        {portfolio.skills.map((skill) => (
          <li key={skill} className="stamp flex min-h-[3.6em] items-center justify-center px-[0.4em] text-center text-[0.9em] font-bold">
            <bdi>{skill}</bdi>
          </li>
        ))}
      </ul>
    </PageFrame>
  );
}

function ProjectCard({ project }: { project: Project }): ReactElement {
  return (
    <li className="rounded-[0.7em] border border-[#2f4a8f]/20 bg-white/70 p-[0.7em]">
      <p className="text-[0.72em] text-[#c2484c]">{project.category}</p>
      <a className="block font-black text-[#24397a] underline decoration-[#3d55b8]/40" href={project.url} {...EXTERNAL_LINK}>
        {project.title} ↗
      </a>
      <div className="flex items-center justify-between gap-[0.5em] text-[0.7em] opacity-75">
        <bdi dir="ltr">{project.tools.join(' · ')}</bdi>
        {project.codeUrl && <a className="font-bold underline" href={project.codeUrl} {...EXTERNAL_LINK}>الكود</a>}
      </div>
    </li>
  );
}

interface ProjectsPageProps { projects: readonly Project[]; part: number; partCount: number }

export function ProjectsPage({ projects, part, partCount }: ProjectsPageProps): ReactElement {
  return (
    <PageFrame kicker={`03 · أعمال مختارة (${part}/${partCount})`} title="المشاريع">
      <ul className="flex flex-col gap-[0.6em]">
        {projects.map((project) => <ProjectCard key={project.url} project={project} />)}
      </ul>
    </PageFrame>
  );
}

function ContactRow({ contact }: { contact: ContactLink }): ReactElement {
  return (
    <li>
      <a className="flex items-center justify-between gap-[0.6em] border-b border-[#2f4a8f]/15 py-[0.45em]" href={contact.url} {...EXTERNAL_LINK}>
        <b className="text-[#24397a]">{contact.label}</b>
        <bdi dir="ltr" className="truncate text-[0.8em] opacity-80">{contact.handle}</bdi>
      </a>
    </li>
  );
}

export function ContactPage(): ReactElement {
  return (
    <PageFrame kicker="04 · تواصل" title={portfolio.contactTitle}>
      <p className="text-[0.9em] leading-relaxed">{portfolio.contactNote}</p>
      <ul>{portfolio.contacts.map((contact) => <ContactRow key={contact.url} contact={contact} />)}</ul>
    </PageFrame>
  );
}

export function NotesPage(): ReactElement {
  return (
    <PageFrame kicker="ملاحظات" title="الصفحة التالية لك">
      <p className="text-[0.95em] leading-relaxed">هذه الصفحة محجوزة لمشروعك القادم.</p>
    </PageFrame>
  );
}
