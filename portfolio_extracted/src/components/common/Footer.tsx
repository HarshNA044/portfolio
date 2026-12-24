import React from 'react';
import { ArrowUpRight, Github, Linkedin, Twitter, Globe, Mail } from 'lucide-react';
import { PersonalProfile } from '../../types/portfolio';

export const Footer: React.FC<{ profile: PersonalProfile; onOpenAdmin?: () => void }> = ({ profile, onOpenAdmin }) => {
  const social = profile.socials || {} as any;
  const links = [
    social.github || profile.socialLinks?.find(s => s.platform === 'github')?.url,
    social.linkedin || profile.socialLinks?.find(s => s.platform === 'linkedin')?.url,
    social.twitter || profile.socialLinks?.find(s => s.platform === 'twitter')?.url,
    social.website || profile.socialLinks?.find(s => s.platform === 'website')?.url,
  ].filter(Boolean) as string[];
  return <footer id="contact" className="portfolio-footer">
    <div className="footer-wrap">
      <div className="footer-label">07 / CONTACT</div>
      <div className="footer-main"><div><p className="eyebrow">Have something in mind?</p><h2>Let's talk.</h2><p>{profile.tagline || profile.shortIntro || 'Open to internships, collaborations and interesting technical problems.'}</p></div><a className="footer-email" href={profile.email ? `mailto:${profile.email}` : '#home'}><Mail size={18}/>{profile.email || 'Get in touch'}<ArrowUpRight size={18}/></a></div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} {profile.name || 'Portfolio'}</span><div className="footer-socials">{links.map((l, i) => <a key={i} href={l} target="_blank" rel="noreferrer"><span>{i === 0 ? <Github size={16}/> : i === 1 ? <Linkedin size={16}/> : i === 2 ? <Twitter size={16}/> : <Globe size={16}/>}</span></a>)}<button onClick={() => window.scrollTo({top:0,behavior:'smooth'})}>Back to top ↑</button>{onOpenAdmin && <button onClick={onOpenAdmin}>Admin</button>}</div></div>
    </div>
  </footer>;
};
