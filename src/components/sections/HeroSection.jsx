import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { HeroWaveBackground } from './HeroWaveBackground';
import { ResumePreviewModal } from '../common/ResumePreviewModal';

const normalizeUrl = (value) => {
    if (!value)
        return '';
    return /^https?:\/\//i.test(value) ? value : `https://${value}`;
};

const EASE_OUT = [0.22, 1, 0.36, 1];

export const HeroSection = ({
    profile,
    activeResume,
    activeResumeUrl = '/api/resume/download-active',
}) => {
    const heroRef = useRef(null);
    const [resumeOpen, setResumeOpen] = useState(false);

    const github = normalizeUrl(
        profile.socials?.github ||
        profile.socialLinks?.find((s) => s.platform?.toLowerCase() === 'github')?.url
    );
    const linkedin = normalizeUrl(
        profile.socials?.linkedin ||
        profile.socialLinks?.find((s) => s.platform?.toLowerCase() === 'linkedin')?.url
    );
    const name = profile.name?.trim() || 'Harsh';
    const intro =
        profile.shortIntro ||
        profile.tagline ||
        'I design and ship full-stack web applications, developer tooling, and practical AI systems with a focus on speed, clarity, and reliable engineering.';
    const email = profile.email || 'harshna63@gmail.com';

    const targetResumeUrl = activeResume?.fileUrl || activeResumeUrl;
    const resumeFileName = activeResume?.fileName || 'Harsh_Resume.pdf';

    const handleDownloadResume = () => {
        setResumeOpen(true);
    };

    return (
        <section
            ref={heroRef}
            id="home"
            style={{ touchAction: 'pan-y' }}
            className="relative overflow-hidden bg-[#FAFAFA] dark:bg-[#0A0A0B] text-[#111113] dark:text-[#F4F4F5] min-h-[min(calc(100svh-4rem),700px)] flex items-center justify-center"
        >
            {/* Interactive HTML Canvas Animated Wave Background */}
            <HeroWaveBackground containerRef={heroRef} />

            {/* Centered Editorial Hero Content */}
            <div className="relative z-10 w-full max-w-[1120px] mx-auto px-5 sm:px-8 py-12 sm:py-16 flex flex-col items-center text-center">
                <div className="flex flex-col items-center space-y-7 sm:space-y-8">
                    <h1
                        style={{ fontSize: 'clamp(40px, 7.5vw, 88px)' }}
                        className="hero-text-halo font-display font-bold tracking-[-0.04em] leading-[1.03] text-[#111113] dark:text-[#F4F4F5] text-balance"
                    >
                        <span className="block overflow-hidden pb-1">
                            <motion.span
                                className="block"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.36, delay: 0.04, ease: EASE_OUT }}
                            >
                                Hi, I&apos;m {name}.
                            </motion.span>
                        </span>
                        <span className="block overflow-hidden pb-3">
                            <motion.span
                                className="block text-zinc-700 dark:text-zinc-300 font-semibold"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.36, delay: 0.14, ease: EASE_OUT }}
                            >
                                I build{' '}
                                <span className="relative inline-block text-[#111113] dark:text-[#F4F4F5]">
                                    <span>clean</span>
                                    <svg
                                        aria-hidden="true"
                                        viewBox="0 0 180 18"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        className="absolute left-0 -bottom-[0.06em] w-full h-[0.22em] text-blue-600 dark:text-blue-400 overflow-visible pointer-events-none"
                                    >
                                        <motion.path
                                            d="M3 12C42 4.5 92 14.5 138 7.5C156 5 168 6.2 177 8.8"
                                            stroke="currentColor"
                                            strokeWidth="4.2"
                                            strokeLinecap="round"
                                            initial={{ pathLength: 0, opacity: 0 }}
                                            animate={{ pathLength: 1, opacity: 1 }}
                                            transition={{
                                                pathLength: { duration: 0.48, delay: 0.42, ease: EASE_OUT },
                                                opacity: { duration: 0.12, delay: 0.42 },
                                            }}
                                        />
                                    </svg>
                                </span>{' '}
                                software for the web.
                            </motion.span>
                        </span>
                    </h1>

                    <motion.p
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.32, delay: 0.28, ease: EASE_OUT }}
                        className="hero-text-halo text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-[1.7] max-w-xl"
                    >
                        {intro}
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.36, ease: EASE_OUT }}
                        className="flex flex-nowrap items-center justify-center gap-2 sm:gap-3 pt-1 w-full max-w-full"
                    >
                        <Link
                            to="/projects"
                            className="group inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-[#111113] hover:bg-blue-600 dark:bg-[#F4F4F5] dark:hover:bg-blue-500 text-white dark:text-[#0A0A0B] dark:hover:text-white font-semibold text-xs sm:text-sm transition-colors duration-200 whitespace-nowrap shrink-0"
                        >
                            <span>View Projects</span>
                            <ArrowRight
                                className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 ease-out group-hover:translate-x-1 shrink-0"
                                aria-hidden="true"
                            />
                        </Link>

                        <button
                            type="button"
                            onClick={handleDownloadResume}
                            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-[#FAFAFA] dark:bg-[#0A0A0B] hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-[#111113] dark:text-[#F4F4F5] font-semibold text-xs sm:text-sm transition-colors duration-200 whitespace-nowrap shrink-0"
                        >
                            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                            <span>Download Resume</span>
                        </button>
                    </motion.div>

                    {/* Centered Social Links */}
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28, delay: 0.44, ease: EASE_OUT }}
                        className="hero-text-halo flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-sm text-zinc-600 dark:text-zinc-400"
                    >
                        {github && (
                            <a
                                href={github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 hover:text-[#111113] dark:hover:text-[#F4F4F5] transition-colors"
                            >
                                <Github className="w-4 h-4" aria-hidden="true" />
                                <span>GitHub</span>
                            </a>
                        )}
                        {linkedin && (
                            <a
                                href={linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 hover:text-[#111113] dark:hover:text-[#F4F4F5] transition-colors"
                            >
                                <Linkedin className="w-4 h-4" aria-hidden="true" />
                                <span>LinkedIn</span>
                            </a>
                        )}
                        <a
                            href={`mailto:${email}`}
                            aria-label="Email"
                            className="inline-flex items-center gap-1.5 hover:text-[#111113] dark:hover:text-[#F4F4F5] transition-colors"
                        >
                            <Mail className="w-4 h-4" aria-hidden="true" />
                            <span>Email</span>
                        </a>
                    </motion.div>
                </div>
            </div>

            <ResumePreviewModal
                isOpen={resumeOpen}
                onClose={() => setResumeOpen(false)}
                resumeUrl={targetResumeUrl}
                fallbackDataUrl={activeResume?.fileDataUrl || ''}
                fileName={resumeFileName}
            />
        </section>
    );
};
