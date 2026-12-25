import React, { useMemo } from 'react';
import { GitHubActivityDashboard } from './GitHubActivityDashboard';
import { ExperienceTimeline } from './ExperienceTimeline';
import { INITIAL_PORTFOLIO_DATA } from '../../data/initialData';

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
    experience = [],
    education = [],
    showGitHubActivity = true,
}) => {
    const bioText = useMemo(() => resolveFullBio(profile), [profile]);
    const role = profile.title || 'Computer Science Student & Developer';
    const focus = profile.focus?.trim() || 'Full-Stack Web, Developer Tools & Applied AI';

    const experienceEntries = useMemo(() => experience.map((item, idx) => ({
        id: item.id || `exp-${idx}`,
        title: item.role,
        organization: item.location ? `${item.organization} · ${item.location}` : item.organization,
        period: item.startDate
            ? `${item.startDate} – ${item.endDate || 'Present'}`
            : item.endDate || '',
        summary: item.description || '',
        highlights: item.responsibilities || [],
        logoUrl: item.logoUrl,
    })), [experience]);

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
        <section
            id="about"
            className="py-10 sm:py-14 bg-[#FAFAFA] dark:bg-[#0A0A0B]"
        >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
                    {/* Left Column: About Heading, Education, Full Bio & Metadata */}
                    <div className="lg:col-span-5 space-y-7">
                        <div className="space-y-4">
                            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5]">
                                About
                            </h2>

                            {educationItems.length > 0 && (
                                <div className="space-y-3">
                                    <h3 className="font-display text-lg font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5]">
                                        Education
                                    </h3>
                                    <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-t border-zinc-200 dark:border-zinc-800">
                                        {educationItems.map((edu) => {
                                            const subParts = [edu.institution, edu.location].filter(Boolean);
                                            return (
                                                <div key={edu.id} className="py-3.5 space-y-1.5">
                                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                        <h4 className="font-display text-[15.5px] font-semibold text-[#111113] dark:text-[#F4F4F5]">
                                                            {edu.title}
                                                        </h4>
                                                        {edu.period && (
                                                            <span className="font-mono text-[11.5px] text-zinc-500 dark:text-zinc-400 tabular-nums whitespace-nowrap">
                                                                {edu.period}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {subParts.length > 0 && (
                                                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                                            {subParts.join(' · ')}
                                                        </p>
                                                    )}

                                                    {edu.grade && (
                                                        <p className="font-mono text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                                                            {edu.grade}
                                                        </p>
                                                    )}

                                                    {edu.description && (
                                                        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed pt-0.5">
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
                                    </div>
                                </div>
                            )}

                            <p className="text-[15.5px] sm:text-base text-zinc-600 dark:text-zinc-400 leading-[1.8]">
                                {bioText}
                            </p>
                        </div>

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
                        </dl>
                    </div>

                    {/* Right Column: Scroll-Filling Experience Timeline */}
                    <div className="lg:col-span-7 space-y-6">
                        <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5]">
                            Experience
                        </h3>
                        <ExperienceTimeline entries={experienceEntries} />
                    </div>
                </div>

                {/* Live GitHub Activity Dashboard */}
                {showGitHubActivity && (
                    <div>
                        <GitHubActivityDashboard profile={profile} />
                    </div>
                )}
            </div>
        </section>
    );
};
