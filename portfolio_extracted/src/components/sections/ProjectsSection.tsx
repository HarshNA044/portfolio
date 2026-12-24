import React, { useState } from 'react';
import { ArrowUpRight, Github, FolderOpen } from 'lucide-react';
import { ProjectItem } from '../../types/portfolio';
import { ProjectDetailModal } from '../common/ProjectDetailModal';

const url = (v?: string | null) => !v ? '' : /^https?:\/\//.test(v) ? v : `https://${v}`;

export const ProjectsSection: React.FC<{ projects: ProjectItem[] }> = ({ projects = [] }) => {
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  if (!projects.length) return null;
  return <>
    <section id="projects" className="editorial-section projects-section">
      <div className="editorial-wrap">
        <div className="projects-heading">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2>Projects, not just screenshots.</h2>
            <p className="section-lead">A selection of things built to solve a problem, learn a system or test an idea.</p>
          </div>
        </div>
        <div className="project-list">
          {projects.map((p, i) => {
            const image = p.thumbnailUrl || p.images?.[0];
            return (
              <article className="project-row" key={p.id || i} onClick={() => setSelected(p)}>
                <div className="project-image">{image ? <img src={image} alt={p.title} /> : <FolderOpen size={30}/>}</div>
                <div className="project-info"><div className="project-meta"><span>{p.category || 'Project'}</span></div><h3>{p.title}</h3><p>{p.shortDescription || p.detailedDescription}</p>{p.technologies?.length ? <div className="project-tech">{p.technologies.slice(0, 5).map((t, j) => <span key={j}>{t}</span>)}</div> : null}</div>
                <div className="project-actions" onClick={e => e.stopPropagation()}>
                  {p.githubUrl && <a href={url(p.githubUrl)} target="_blank" rel="noreferrer" title="GitHub"><Github size={17}/></a>}
                  {p.demoUrl && <a href={url(p.demoUrl)} target="_blank" rel="noreferrer" title="Live demo"><ArrowUpRight size={18}/></a>}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
    <ProjectDetailModal project={selected} onClose={() => setSelected(null)} />
  </>;
};
