import React from 'react';
import { ExternalLink, Award } from 'lucide-react';
import { CertificationItem } from '../../types/portfolio';

export const CertificationsSection: React.FC<{ certifications: CertificationItem[] }> = ({ certifications = [] }) => {
  if (!certifications.length) return null;
  return <section id="certifications" className="editorial-section certifications-section">
    <div className="editorial-wrap">
      <div className="cert-head">
        <div>
          <p className="eyebrow">Credentials</p>
          <h2>Certificates &amp; learning.</h2>
          <p className="section-lead">Courses and credentials that mark specific skills, not just attendance.</p>
        </div>
      </div>
      <div className="cert-list">
        {certifications.map((c, i) => <article className="cert-row" key={c.id || i}>
          <div className="cert-icon"><Award size={19}/></div><div className="cert-main"><p>{c.issuingOrganization}</p><h3>{c.name}</h3>{c.credentialId && <small>Credential {c.credentialId}</small>}</div><div className="cert-date">{c.issueDate || ''}</div>{c.credentialUrl && <a className="cert-link" href={c.credentialUrl} target="_blank" rel="noreferrer"><ExternalLink size={16}/></a>}
        </article>)}
      </div>
    </div>
  </section>;
};
