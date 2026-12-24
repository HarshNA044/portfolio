import React from 'react';
import { Mail, Phone, MapPin, GraduationCap } from 'lucide-react';
import { PersonalProfile, HighlightStat } from '../../types/portfolio';

export const AboutSection: React.FC<{ profile: PersonalProfile; stats?: HighlightStat[] }> = ({ profile, stats }) => {
  const about = profile.about || profile.bio || "I'm a computer science student who enjoys turning ideas into working software.";
  const effectiveStats = stats?.length ? stats : (profile.stats?.length ? profile.stats : []);
  const details = [
    profile.email && { label: 'Email', value: profile.email, icon: Mail, href: `mailto:${profile.email}` },
    profile.phone && { label: 'Phone', value: profile.phone, icon: Phone, href: `tel:${profile.phone}` },
    profile.location && { label: 'Based in', value: profile.location, icon: MapPin },
    (profile.university || profile.currentEducation) && { label: 'Studying at', value: profile.university || profile.currentEducation, icon: GraduationCap }
  ].filter(Boolean) as any[];

  return (
    <section id="about" className="editorial-section about-section">
      <div className="editorial-wrap about-grid">
        <div className="about-stamp"><span>ABOUT</span></div>
        <div className="about-copy">
          <p className="eyebrow">A little context</p>
          <h2>Curious by default.<br/><i>Practical by choice.</i></h2>
          {about.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
          <div className="quote-line">“Build to understand. Refine to make it useful.”</div>
        </div>
        <aside className="about-aside">
          {details.length > 0 && <div className="detail-list">{details.map((d, i) => { const Icon = d.icon; return <a key={i} href={d.href || undefined}><Icon size={16}/><span><small>{d.label}</small>{d.value}</span></a> })}</div>}
          {effectiveStats.length > 0 && <div className="stat-strip">{effectiveStats.map((s, i) => <div key={i}><strong>{s.num}</strong><span>{s.label}</span></div>)}</div>}
        </aside>
      </div>
    </section>
  );
};
