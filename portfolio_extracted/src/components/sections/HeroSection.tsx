import React from 'react';
import { ArrowDownRight, ArrowUpRight, Github, Linkedin, Mail, MapPin, Terminal } from 'lucide-react';
import { PersonalProfile } from '../../types/portfolio';

interface HeroSectionProps { profile: PersonalProfile; }

const normalizeUrl = (value?: string) => {
  if (!value) return '';
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
};

export const HeroSection: React.FC<HeroSectionProps> = ({ profile }) => {
  const github = normalizeUrl(profile.socials?.github || profile.socialLinks?.find(s => s.platform?.toLowerCase() === 'github')?.url);
  const linkedin = normalizeUrl(profile.socials?.linkedin || profile.socialLinks?.find(s => s.platform?.toLowerCase() === 'linkedin')?.url);
  const status = profile.availableForHire ? 'AVAILABLE FOR OPPORTUNITIES' : 'CURRENTLY BUILDING';
  const role = profile.title || 'Computer Science Student';

  return (
    <header id="home" className="hero-x">
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="hero-noise" aria-hidden="true" />

      <div className="hero-x-inner">
        <div className="hero-kicker">
          <span className="hero-live-dot" />
          <span>{status}</span>
          <span className="hero-kicker-sep">/</span>
          <span>NEW DELHI · INDIA</span>
        </div>

        <div className="hero-x-main">
          <div className="hero-x-copy">
            <p className="hero-command"><Terminal size={14} /> /usr/bin/harsh</p>
            <h1>
              <span className="hero-name">{profile.name || 'Harsh'}</span>
              <span className="hero-outline">builds</span>
              <span className="hero-orange">things.</span>
            </h1>
            <p className="hero-x-role">{role} <b>×</b> AI / ML enthusiast <b>×</b> web builder</p>
            <p className="hero-x-intro">
              {profile.shortIntro || profile.bio || 'I turn ideas into software, learn by building, and keep pulling systems apart until I understand how they work.'}
            </p>
            <div className="hero-x-actions">
              <a href="#projects" className="hero-btn hero-btn-solid">SEE THE WORK <ArrowUpRight size={16} /></a>
              <a href="#contact" className="hero-btn hero-btn-line">START A CONVERSATION <ArrowUpRight size={16} /></a>
            </div>
            <div className="hero-social-row">
              {github && <a href={github} target="_blank" rel="noreferrer"><Github size={16}/> GitHub</a>}
              {linkedin && <a href={linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/> LinkedIn</a>}
              {profile.email && <a href={`mailto:${profile.email}`}><Mail size={16}/> Email</a>}
            </div>
          </div>

          <div className="hero-x-side">
            <div className="hero-terminal">
              <div className="terminal-top">
                <div className="terminal-lights"><i/><i/><i/></div>
                <span>harsh_profile.py</span>
                <span className="terminal-read">READ ONLY</span>
              </div>
              <div className="terminal-code">
                <div><em>01</em><span><b>class</b> Developer:</span></div>
                <div><em>02</em><span className="indent"><b>focus</b> = [<mark>"WEB"</mark>, <mark>"AI/ML"</mark>]</span></div>
                <div><em>03</em><span className="indent"><b>learn</b> = <mark>"by_building"</mark></span></div>
                <div><em>04</em><span className="indent"><b>location</b> = <mark>"Delhi, IN"</mark></span></div>
                <div><em>05</em><span className="indent"><b>degree</b> = <mark>"BSc (Hons.)"</mark></span></div>
                <div><em>06</em><span className="indent"><b>status</b> = <mark>"{profile.availableForHire ? 'open_to_work' : 'building'}"</mark></span></div>
                <div><em>07</em><span className="indent"><b>ship</b>() <strong>→</strong> <mark>"something_useful"</mark></span></div>
              </div>
              <div className="terminal-footer"><span>python 3.x</span><span>UTF-8</span><span>Ln 07, Col 42</span></div>
            </div>

            <div className="hero-x-note">
              <span>01</span>
              <p>Not a finished product.<br/><strong>A work in progress.</strong></p>
            </div>
          </div>
        </div>

        <a className="hero-scroll" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDownRight size={16}/></a>
      </div>
    </header>
  );
};
