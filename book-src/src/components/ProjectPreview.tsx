/** Quick preview of one project: description, problem, solution, stack and links. */
import type { ReactElement } from 'react';
import type { Project } from '../data/types';
import { useLanguage } from '../lib/language';
import { Dialog } from './Dialog';

const EXTERNAL_LINK = { target: '_blank', rel: 'noopener noreferrer' } as const;

export function ProjectPreview({ project, onClose }: { project: Project; onClose: () => void }): ReactElement {
  const { ui } = useLanguage();
  return (
    <Dialog title={project.title} onClose={onClose}>
      <p className="text-sm font-bold text-[#c2484c]">{project.category}</p>
      <p className="mt-2 leading-relaxed">{project.description}</p>
      <h3 className="mt-3 font-black">{ui.problem}</h3>
      <p className="text-sm leading-relaxed">{project.problem}</p>
      <h3 className="mt-3 font-black">{ui.solution}</h3>
      <ul className="list-disc ps-5 text-sm leading-relaxed">
        {project.solution.map((point) => <li key={point}>{point}</li>)}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label={ui.tools}>
        {project.tools.map((tool) => <li key={tool} className="stamp px-2 py-0.5 text-xs font-bold"><bdi>{tool}</bdi></li>)}
      </ul>
      <div className="mt-4 flex gap-2">
        <a className="primary-button flex-1" href={project.url} {...EXTERNAL_LINK}>{ui.demo}</a>
        {project.codeUrl && <a className="secondary-button flex-1" href={project.codeUrl} {...EXTERNAL_LINK}>{ui.code}</a>}
      </div>
    </Dialog>
  );
}
