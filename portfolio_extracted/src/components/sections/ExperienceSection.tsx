import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { ExperienceItem } from '../../types/portfolio';

export const ExperienceSection: React.FC<{ experience: ExperienceItem[] }> = ({ experience = [] }) => {
  if (!experience.length) return null;
  return (
    <section id="experience" className="editorial-section experience-section">
      <div className="editorial-wrap">
        <div className="section-intro split-intro">
          <div>
            <p className="eyebrow">Experience</p>
            <h2>Things I have worked on.</h2>
            <p className="section-lead">A chronological record of internships, roles and hands-on technical work.</p>
          </div>
        </div>
        <div className="experience-list">
          {experience.map((item, idx) => {
            const dates = item.startDate ? `${item.startDate} — ${item.endDate || 'Present'}` : (item.endDate || 'Present');
            return (
              <article className="experience-entry" key={item.id || idx}>
                <div className="experience-content">
                  <div className="experience-top"><span className="experience-date"><Calendar size={13}/>{dates}</span>{item.location && <span className="experience-location"><MapPin size={13}/>{item.location}</span>}</div>
                  <h3>{item.role}</h3><p className="experience-company">{item.organization}</p>
                  {item.description && <p className="experience-description">{item.description}</p>}
                  {item.technologies?.length ? <div className="tech-line">{item.technologies.map((t, i) => <span key={i}>{t}</span>)}</div> : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
