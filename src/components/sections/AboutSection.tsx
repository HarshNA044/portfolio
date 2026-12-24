import React, { useMemo } from 'react';
import { PersonalProfile, ExperienceItem, EducationItem } from '../../types/portfolio';
import { GitHubActivityDashboard } from './GitHubActivityDashboard';
import { ExperienceTimeline, TimelineEntry } from './ExperienceTimeline';

interface AboutProps {
  profile: PersonalProfile;
  experience?: ExperienceItem[];
  education?: EducationItem[];
  showGitHubActivity?: boolean;
}

export const AboutSection: React.FC<AboutProps> = ({
  profile,
  experience = [],
  education = [],
  showGitHubActivity = true,
}) => {
  const bioText =
    profile.bio ||
    profile.about ||
    'I am a Computer Science student passionate about building clean, dependable web applications and practical AI workflows. I care deeply about readable code, fast interfaces, and turning complex technical ideas into simple tools people enjoy using.';

  const role = profile.title || 'Computer Science Student & Developer';
  const focus = profile.focus?.trim() || 'Full-Stack Web, Developer Tools & Applied AI';
  const email = profile.email || 'harshna63@gmail.com';

  const timelineEntries: TimelineEntry[] = useMemo(() => {
    const expEntries: TimelineEntry[] = experience.map((item, idx) => ({
      id: item.id || `exp-${idx}`,
      title: item.role,
      organization: item.location ? `${item.organization} · ${item.location}` : item.organization,
      period: item.startDate
        ? `${item.startDate} – ${item.endDate || 'Present'}`
        : item.endDate || '',
      summary: item.description || '',
      highlights: item.responsibilities || [],
      logoUrl: item.logoUrl,
    }));

    const eduEntries: TimelineEntry[] = education.map((edu, idx) => ({
      id: edu.id || `edu-${idx}`,
      title: [edu.degree, edu.fieldOfStudy].filter(Boolean).join(' ') || 'Degree',
      organization: edu.location ? `${edu.institution} · ${edu.location}` : edu.institution,
      period: edu.startYear ? `${edu.startYear} – ${edu.endYear || 'Present'}` : '',
      summary: edu.description || '',
      highlights: [],
      logoUrl: edu.logoUrl,
    }));

    return [...expEntries, ...eduEntries];
  }, [experience, education]);

  return (
    <section
      id="about"
      className="py-20 sm:py-24 bg-[#F8F9FC] dark:bg-[#090A0F] border-b border-zinc-200/90 dark:border-zinc-800/90"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Background, Bio & Summary DL Card */}
          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-3">
              <p className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400">
                Background
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
                About
              </h2>
              <p className="text-[15.5px] sm:text-base text-zinc-600 dark:text-zinc-400 leading-[1.8]">
                {bioText}
              </p>
            </div>

            <dl className="rounded-2xl bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
              <div className="px-5 py-4 flex flex-col gap-1">
                <dt className="font-mono text-[11px] text-zinc-500 dark:text-zinc-500">
                  Role
                </dt>
                <dd className="text-sm font-medium text-[#101218] dark:text-[#F4F5F8]">
                  {role}
                </dd>
              </div>

              <div className="px-5 py-4 flex flex-col gap-1">
                <dt className="font-mono text-[11px] text-zinc-500 dark:text-zinc-500">
                  Focus
                </dt>
                <dd className="text-sm font-medium text-[#101218] dark:text-[#F4F5F8]">
                  {focus}
                </dd>
              </div>

              <div className="px-5 py-4 flex flex-col gap-1">
                <dt className="font-mono text-[11px] text-zinc-500 dark:text-zinc-500">
                  Email
                </dt>
                <dd>
                  <a
                    href={`mailto:${email}`}
                    className="font-mono text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-4"
                  >
                    {email}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Column: Scroll-Animated Experience & Education Timeline */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
              Experience &amp; Education
            </h3>
            <ExperienceTimeline entries={timelineEntries} />
          </div>
        </div>

        {/* Preserved Live GitHub Activity Dashboard */}
        {showGitHubActivity && (
          <div>
            <GitHubActivityDashboard profile={profile} />
          </div>
        )}
      </div>
    </section>
  );
};
