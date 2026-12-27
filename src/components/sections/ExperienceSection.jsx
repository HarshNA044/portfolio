import React, { useMemo } from 'react';
import { ExperienceTimeline } from './ExperienceTimeline';

export const ExperienceSection = ({ experience = [] }) => {
    const experienceEntries = useMemo(() => (experience || [])
        .filter((item) => item && item.visible !== false)
        .map((item, idx) => ({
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

    return (
        <section
            id="experience"
            className="py-10 sm:py-14 bg-[#FAFAFA] dark:bg-[#0A0A0B] border-t border-zinc-200/80 dark:border-zinc-800/80"
        >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5]">
                    Experience
                </h2>

                <div className="max-w-4xl">
                    <ExperienceTimeline entries={experienceEntries} />
                </div>
            </div>
        </section>
    );
};
