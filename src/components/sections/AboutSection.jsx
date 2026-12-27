import React, { useMemo } from 'react';
import { GitHubActivityDashboard } from './GitHubActivityDashboard';
import { ScrollRevealText } from '../common/ScrollRevealText';
import { INITIAL_PORTFOLIO_DATA } from '../../data/initialData';
import developerCodingImg from '../../assets/images/developer_coding_illustration_1798356072566.jpg';

const TRUNCATED_BIO_REGEX = /(?:^|\s)(?:i am a|i'm a|a|an|the|to|of|in|on|at|for|with|and|or|is|are|am|who|that)$/i;

function isLikelyTruncatedBio(text) {
    const clean = String(text || '').trim();
    if (!clean)
        return true;
    if (clean.length < 24)
        return true;
    if (!/[.!?]$/.test(clean) && TRUNCATED_BIO_REGEX.test(clean))
        return true;
    return false;
}

function resolveFullBio(profile) {
    const candidates = [
        profile?.bio,
        profile?.about,
        profile?.headline,
        INITIAL_PORTFOLIO_DATA.profile.bio,
    ]
        .map((val) => String(val || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);

    const complete = candidates.find((c) => !isLikelyTruncatedBio(c));
    if (complete)
        return complete;
    return candidates[0] || INITIAL_PORTFOLIO_DATA.profile.bio;
}

function formatDegreeTitle(degree, fieldOfStudy) {
    const cleanDegree = String(degree || '').replace(/\s+/g, ' ').trim();
    const cleanField = String(fieldOfStudy || '').replace(/\s+/g, ' ').trim();

    let combined = cleanDegree;
    if (cleanField) {
        if (!combined) {
            combined = cleanField;
        }
        else if (!combined.toLowerCase().includes(cleanField.toLowerCase())) {
            combined = `${combined} ${cleanField}`;
        }
    }

    // Collapse any accidental duplicate trailing phrase like "Computer Science Computer Science"
    combined = combined.replace(/\b([A-Za-z]+(?:\s+[A-Za-z]+){0,3})\s+\1\b/gi, '$1').trim();
    return combined || 'Degree';
}

export const AboutSection = ({
    profile,
    education = [],
    showGitHubActivity = true,
}) => {
    const bioText = useMemo(() => resolveFullBio(profile), [profile]);
    const role = profile.title || 'Computer Science Student & Developer';
    const focus = profile.focus?.trim() || 'Full-Stack Web, Developer Tools & Applied AI';

    const educationItems = useMemo(() => education
        .filter((edu) => edu && (edu.degree || edu.fieldOfStudy || edu.institution))
        .map((edu, idx) => ({
            id: edu.id || `edu-${idx}`,
            title: formatDegreeTitle(edu.degree, edu.fieldOfStudy),
            institution: edu.institution || '',
            location: edu.location || '',
            period: edu.startYear ? `${edu.startYear} – ${edu.endYear || 'Present'}` : (edu.endYear || ''),
            grade: edu.grade || '',
            description: edu.description || '',
            coursework: Array.isArray(edu.relevantCoursework)
                ? edu.relevantCoursework.map((c) => String(c || '').trim()).filter(Boolean)
                : [],
        })), [education]);

    return (
        <>
            <section
                id="about"
                className="py-10 sm:py-14 bg-[#FAFAFA] dark:bg-[#0A0A0B]"
            >
                <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] gap-8 lg:gap-12 items-start">
                        <div className="space-y-8 min-w-0">
                            {/* About Heading & Scroll-Lit Introduction Paragraph */}
                            <div className="space-y-4">
                                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5]">
                                    About
                                </h2>

                                <ScrollRevealText
                                    text={bioText}
                                    textClassName="font-display font-normal text-[clamp(17px,1.8vw,22px)] leading-[1.65] text-justify text-[#111113] dark:text-[#F4F4F5]"
                                />
                            </div>

                            {/* Role / Focus / Education */}
                            <dl className="border-t border-b border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
                                <div className="py-3.5 flex flex-col gap-1">
                                    <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                                        Role
                                    </dt>
                                    <dd className="text-sm font-medium text-[#111113] dark:text-[#F4F4F5]">
                                        {role}
                                    </dd>
                                </div>

                                <div className="py-3.5 flex flex-col gap-1">
                                    <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                                        Focus
                                    </dt>
                                    <dd className="text-sm font-medium text-[#111113] dark:text-[#F4F4F5]">
                                        {focus}
                                    </dd>
                                </div>

                                {educationItems.length > 0 && (
                                    <div className="py-3.5 flex flex-col gap-2.5">
                                        <dt className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                                            Education
                                        </dt>
                                        <dd className="space-y-3">
                                            {educationItems.map((edu) => {
                                                const subParts = [edu.institution, edu.location].filter(Boolean);
                                                return (
                                                    <div key={edu.id} className="space-y-1">
                                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                            <span className="text-sm font-semibold text-[#111113] dark:text-[#F4F4F5]">
                                                                {edu.title}
                                                            </span>
                                                            {edu.period && (
                                                                <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums whitespace-nowrap">
                                                                    {edu.period}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {subParts.length > 0 && (
                                                            <p className="text-[13px] text-zinc-600 dark:text-zinc-400">
                                                                {subParts.join(' · ')}
                                                            </p>
                                                        )}

                                                        {edu.grade && (
                                                            <p className="font-mono text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                                                                {edu.grade}
                                                            </p>
                                                        )}

                                                        {edu.description && (
                                                            <p className="text-[13px] text-zinc-600 dark:text-zinc-400 leading-relaxed pt-0.5">
                                                                {edu.description}
                                                            </p>
                                                        )}

                                                        {edu.coursework.length > 0 && (
                                                            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed pt-0.5">
                                                                Coursework: {edu.coursework.join(' · ')}
                                                            </p>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        </div>

                        {/* Developer Coding Illustration */}
                        <div className="w-full max-w-[340px] lg:max-w-none mx-auto lg:mx-0 lg:sticky lg:top-24">
                            <div className="overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-[#F4F5F7]">
                                <img
                                    src={developerCodingImg}
                                    alt="Illustration of a man wearing glasses sitting at a desk and coding on a laptop"
                                    referrerPolicy="no-referrer"
                                    className="w-full aspect-square object-cover block dark:brightness-95"
                                    loading="lazy"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Live GitHub Activity Dashboard */}
            {showGitHubActivity && (
                <section className="py-10 sm:py-14 bg-[#FAFAFA] dark:bg-[#0A0A0B]">
                    <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
                        <GitHubActivityDashboard profile={profile} />
                    </div>
                </section>
            )}
        </>
    );
};
