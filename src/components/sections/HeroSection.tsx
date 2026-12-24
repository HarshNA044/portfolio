import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Github, Linkedin, Mail, Terminal, FileCode2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PersonalProfile, ResumeVersion } from '../../types/portfolio';

interface HeroSectionProps {
  profile: PersonalProfile;
  activeResume?: ResumeVersion | null;
  activeResumeUrl?: string;
  techCount?: number;
}

const normalizeUrl = (value?: string) => {
  if (!value) return '';
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
};

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({
  profile,
  activeResume,
  activeResumeUrl = '/api/resume/download-active',
  techCount = 12,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'terminal'>('profile');

  const github = normalizeUrl(
    profile.socials?.github ||
      profile.socialLinks?.find((s) => s.platform?.toLowerCase() === 'github')?.url
  );
  const linkedin = normalizeUrl(
    profile.socials?.linkedin ||
      profile.socialLinks?.find((s) => s.platform?.toLowerCase() === 'linkedin')?.url
  );

  const name = profile.name?.trim() || 'Harsh';
  const role = profile.title || 'Computer Science Student & Developer';
  const intro =
    profile.shortIntro ||
    profile.tagline ||
    'I design and ship full-stack web applications, developer tooling, and practical AI systems with a focus on speed, clarity, and reliable engineering.';
  const email = profile.email || 'harshna63@gmail.com';
  const githubHandle = useMemo(() => {
    if (profile.githubUsername?.trim()) return profile.githubUsername.trim().replace(/^@/, '');
    if (!github) return 'harshna044';
    const match = github.match(/github\.com\/([^/?#]+)/i);
    return match?.[1] || 'harshna044';
  }, [github, profile.githubUsername]);

  const focusItems = useMemo(() => {
    if (profile.focus?.trim()) {
      return profile.focus
        .split(/[,·&]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3);
    }
    return ['Web Apps', 'Applied AI'];
  }, [profile.focus]);

  const openToWork = profile.availableForHire !== false;

  const handleDownloadResume = () => {
    const targetUrl = activeResume?.fileUrl || activeResumeUrl;
    const a = document.createElement('a');
    a.href = targetUrl;
    a.download = activeResume?.fileName || 'Harsh_Resume.pdf';
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  };

  const editorLines: React.ReactNode[] = [
    <>
      <span className="text-violet-400">export const</span>{' '}
      <span className="text-blue-400">developer</span>{' '}
      <span className="text-zinc-500">=</span>{' '}
      <span className="text-zinc-300">{'{'}</span>
    </>,
    <>
      <span className="pl-4 text-zinc-300">name</span>
      <span className="text-zinc-500">:</span>{' '}
      <span className="text-sky-300">&apos;{name}&apos;</span>
      <span className="text-zinc-500">,</span>
    </>,
    <>
      <span className="pl-4 text-zinc-300">role</span>
      <span className="text-zinc-500">:</span>{' '}
      <span className="text-sky-300">&apos;CS Student &amp; Full-Stack Dev&apos;</span>
      <span className="text-zinc-500">,</span>
    </>,
    <>
      <span className="pl-4 text-zinc-300">focus</span>
      <span className="text-zinc-500">:</span>{' '}
      <span className="text-zinc-300">[</span>
      {focusItems.map((item, fIdx) => (
        <React.Fragment key={item}>
          {fIdx > 0 && <span className="text-zinc-500">, </span>}
          <span className="text-sky-300">&apos;{item}&apos;</span>
        </React.Fragment>
      ))}
      <span className="text-zinc-300">]</span>
      <span className="text-zinc-500">,</span>
    </>,
    <>
      <span className="pl-4 text-zinc-300">skills</span>
      <span className="text-zinc-500">:</span>{' '}
      <span className="text-zinc-300">{'{'}</span>
    </>,
    <>
      <span className="pl-8 text-zinc-400">frontend</span>
      <span className="text-zinc-500">:</span>{' '}
      <span className="text-zinc-300">[</span>
      <span className="text-emerald-300">&apos;React&apos;</span>
      <span className="text-zinc-500">,</span>{' '}
      <span className="text-emerald-300">&apos;TypeScript&apos;</span>
      <span className="text-zinc-500">,</span>{' '}
      <span className="text-emerald-300">&apos;Tailwind&apos;</span>
      <span className="text-zinc-300">]</span>
      <span className="text-zinc-500">,</span>
    </>,
    <>
      <span className="pl-8 text-zinc-400">backend</span>
      <span className="text-zinc-500">:</span>{' '}
      <span className="text-zinc-300">[</span>
      <span className="text-emerald-300">&apos;Python&apos;</span>
      <span className="text-zinc-500">,</span>{' '}
      <span className="text-emerald-300">&apos;FastAPI&apos;</span>
      <span className="text-zinc-500">,</span>{' '}
      <span className="text-emerald-300">&apos;Node.js&apos;</span>
      <span className="text-zinc-300">]</span>
      <span className="text-zinc-500">,</span>
    </>,
    <>
      <span className="pl-8 text-zinc-400">data</span>
      <span className="text-zinc-500">:</span>{' '}
      <span className="text-zinc-300">[</span>
      <span className="text-emerald-300">&apos;PostgreSQL&apos;</span>
      <span className="text-zinc-500">,</span>{' '}
      <span className="text-emerald-300">&apos;LangChain&apos;</span>
      <span className="text-zinc-300">]</span>
      <span className="text-zinc-500">,</span>
    </>,
    <>
      <span className="pl-4 text-zinc-300">{'}'}</span>
      <span className="text-zinc-500">,</span>
    </>,
    <>
      <span className="pl-4 text-zinc-300">github</span>
      <span className="text-zinc-500">:</span>{' '}
      <span className="text-sky-300">&apos;github.com/{githubHandle}&apos;</span>
      <span className="text-zinc-500">,</span>
    </>,
    <>
      <span className="pl-4 text-zinc-300">openToWork</span>
      <span className="text-zinc-500">:</span>{' '}
      <span className={openToWork ? 'text-violet-400' : 'text-zinc-500'}>
        {openToWork ? 'true' : 'false'}
      </span>
      <span className="text-zinc-500">,</span>
    </>,
    <>
      <span className="text-zinc-300">{'};'}</span>
      <span
        aria-hidden="true"
        className="terminal-cursor ml-1.5 inline-block w-[7px] h-[15px] bg-blue-500 align-middle rounded-[1px]"
      />
    </>,
  ];

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#F8F9FC] dark:bg-[#090A0F] text-[#101218] dark:text-[#F4F5F8] border-b border-zinc-200/90 dark:border-zinc-800/90"
    >
      {/* Subtle 48x48 grid masked radially */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 studio-grid studio-grid-mask"
      />
      {/* Dual radial blue/violet ambient glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 studio-glow" />

      <div className="relative max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-22 lg:py-26">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          {/* Left Column: Developer Identity & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <div className="space-y-4">
              <p className="font-mono text-xs sm:text-[13px] font-medium text-blue-600 dark:text-blue-400">
                {role}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.03em] leading-[1.06] text-balance text-[#101218] dark:text-[#F4F5F8]">
                Hi, I&apos;m <span className="studio-gradient-text">{name}</span>.
                <br />I build clean software for the web.
              </h1>

              <p className="text-base sm:text-[17px] text-zinc-600 dark:text-zinc-400 leading-[1.7] max-w-lg">
                {intro}
              </p>
            </div>

            {/* Action Row */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white font-semibold text-sm shadow-sm shadow-blue-500/20 transition-all duration-200 whitespace-nowrap"
              >
                <span>View Projects</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={handleDownloadResume}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/80 dark:bg-[#101219]/80 backdrop-blur-md hover:bg-white dark:hover:bg-[#141722] border border-zinc-200/90 dark:border-zinc-800/90 text-[#101218] dark:text-[#F4F5F8] font-semibold text-sm transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Resume</span>
              </button>
            </div>

            {/* Social Icons + Inline Email */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {github && (
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  title="GitHub"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/75 dark:bg-[#101219]/75 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 transition-colors"
                >
                  <Github className="w-[18px] h-[18px]" />
                </a>
              )}
              {linkedin && (
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  title="LinkedIn"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/75 dark:bg-[#101219]/75 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 transition-colors"
                >
                  <Linkedin className="w-[18px] h-[18px]" />
                </a>
              )}
              <a
                href={`mailto:${email}`}
                aria-label={`Email ${email}`}
                title={`Email ${email}`}
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/75 dark:bg-[#101219]/75 text-zinc-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 transition-colors"
              >
                <Mail className="w-[18px] h-[18px]" />
              </a>
              <a
                href={`mailto:${email}`}
                className="ml-1 font-mono text-xs text-zinc-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {email}
              </a>
            </div>
          </motion.div>

          {/* Right Column: Interactive Code Editor / Terminal Window */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT }}
            className="lg:col-span-6 flex"
          >
            <div className="flex flex-col w-full rounded-2xl overflow-hidden bg-[#0D0F16] border border-zinc-800/90 shadow-2xl shadow-black/25">
              {/* Header Chrome */}
              <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#131620]">
                <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
                  <span className="w-3 h-3 rounded-full bg-zinc-700/90" />
                  <span className="w-3 h-3 rounded-full bg-zinc-700/90" />
                  <span className="w-3 h-3 rounded-full bg-zinc-700/90" />
                </div>

                {/* Interactive Tabs */}
                <div
                  role="tablist"
                  aria-label="Developer window views"
                  className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0D0F16] border border-zinc-800/80"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'profile'}
                    onClick={() => setActiveTab('profile')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'profile'
                        ? 'bg-[#1A1E2E] text-blue-400 font-medium'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>profile.ts</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'terminal'}
                    onClick={() => setActiveTab('terminal')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'terminal'
                        ? 'bg-[#1A1E2E] text-violet-400 font-medium'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>terminal</span>
                  </button>
                </div>

                <span className="hidden sm:block font-mono text-[11px] text-zinc-600 shrink-0">
                  readonly
                </span>
              </div>

              {/* 1px Subtle Blue-to-Violet Gradient Divider */}
              <div
                aria-hidden="true"
                className="h-px w-full bg-gradient-to-r from-blue-500/60 via-violet-500/50 to-transparent"
              />

              {/* Panel Body */}
              <div className="flex-1 min-h-[300px] sm:min-h-[328px] p-4 sm:p-5 overflow-x-auto font-mono text-[12.5px] sm:text-[13px] leading-[1.85]">
                <AnimatePresence mode="wait">
                  {activeTab === 'profile' ? (
                    <motion.div
                      key="tab-profile"
                      role="tabpanel"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="space-y-0"
                    >
                      {editorLines.map((content, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.25,
                            delay: 0.04 + idx * 0.032,
                            ease: EASE_OUT,
                          }}
                          className="flex items-start gap-4 whitespace-nowrap"
                        >
                          <span className="w-5 text-right select-none text-zinc-600 tabular-nums shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-zinc-200">{content}</span>
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="tab-terminal"
                      role="tabpanel"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="space-y-4 text-zinc-300"
                    >
                      <div className="space-y-1">
                        <p>
                          <span className="text-violet-400">~</span>{' '}
                          <span className="text-blue-400">$</span>{' '}
                          <span className="text-zinc-100">whoami</span>
                        </p>
                        <p className="pl-4 text-zinc-400">
                          {name} — Computer Science student crafting fast web apps &amp; applied AI systems.
                        </p>
                      </div>

                      <div className="space-y-1">
                        <p>
                          <span className="text-violet-400">~</span>{' '}
                          <span className="text-blue-400">$</span>{' '}
                          <span className="text-zinc-100">cat stack.txt</span>
                        </p>
                        <p className="pl-4 text-zinc-400">
                          React · TypeScript · Tailwind CSS · Python · FastAPI · Node.js · PostgreSQL · LangChain
                        </p>
                      </div>

                      <div className="space-y-1">
                        <p>
                          <span className="text-violet-400">~</span>{' '}
                          <span className="text-blue-400">$</span>{' '}
                          <span className="text-zinc-100">contact --email</span>
                        </p>
                        <p className="pl-4 text-blue-300">{email}</p>
                      </div>

                      <p className="pt-1">
                        <span className="text-violet-400">~</span>{' '}
                        <span className="text-blue-400">$</span>{' '}
                        <span
                          aria-hidden="true"
                          className="terminal-cursor inline-block w-[7px] h-[15px] bg-violet-400 align-middle rounded-[1px]"
                        />
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Status Bar */}
              <div className="flex items-center justify-between gap-4 px-4 py-2 bg-[#131620] border-t border-zinc-800/80 font-mono text-[11px] text-zinc-500">
                <span>TypeScript · UTF-8</span>
                <span className="tabular-nums">{techCount} technologies</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
