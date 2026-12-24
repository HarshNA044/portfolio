import React from 'react';
import { Calendar, MapPin, BookOpen, GraduationCap } from 'lucide-react';
import { EducationItem } from '../../types/portfolio';

export const EducationSection: React.FC<{ education: EducationItem[] }> = ({ education = [] }) => {
  if (!education.length) return null;
  return (
    <section id="education" className="editorial-section education-section">
      <div className="editorial-wrap">
        <div className="section-intro">
          <div>
            <p className="eyebrow">Education</p>
            <h2>Where the foundation was built.</h2>
            <p className="section-lead">Academic work, coursework and the places that shaped my technical foundation.</p>
          </div>
        </div>
        <div className="education-list">
          {education.map((item, idx) => (
            <article className="education-entry" key={item.id || idx}>
              <div className="entry-year">{item.startYear || ''}<span>{item.endYear ? ` / ${item.endYear}` : ''}</span></div>
              <div className="entry-main">
                <div className="entry-kicker"><GraduationCap size={15} /> {item.degree}</div>
                <h3>{item.degree}{item.fieldOfStudy ? ` in ${item.fieldOfStudy}` : ''}</h3>
                <p className="entry-org">{item.institution}</p>
                <div className="entry-meta">
                  {item.location && <span><MapPin size={14}/>{item.location}</span>}
                  {item.grade && <span>Grade / {item.grade}</span>}
                  {(item.startYear || item.endYear) && <span><Calendar size={14}/>{item.startYear || ''}{item.endYear ? `–${item.endYear}` : ''}</span>}
                </div>
                {item.description && <p className="entry-description">{item.description}</p>}
                {item.relevantCoursework?.length ? (
                  <div className="coursework"><span><BookOpen size={14}/> Coursework</span>{item.relevantCoursework.map((c, i) => <em key={i}>{c}</em>)}</div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
