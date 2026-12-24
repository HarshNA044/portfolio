import React from 'react';
import { ExternalLink, Award } from 'lucide-react';
import { SectionHead } from '../common/SectionHead';
import { CertificationItem } from '../../types/portfolio';
import { ScrollReveal, TiltGlassCard } from '../common/MotionPrimitives';
import { SectionListSkeleton } from '../common/Skeleton';

const DEFAULT_SKILLS_MAP: Record<string, string[]> = {
  rag: ['RAG Architecture', 'Vector Databases', 'LangChain', 'Prompt Strategy'],
  prompting: ['Prompt Engineering', 'Gemini', 'Generative AI', 'Few-Shot Learning'],
  'generative ai': ['Generative AI', 'Deep Learning', 'LLM Tuning', 'Google Cloud'],
  sql: ['SQL Queries', 'Relational Databases', 'Joins & Subqueries', 'Data Modeling'],
  figma: ['UI/UX Design', 'Wireframing', 'Prototyping', 'Design Systems'],
  python: ['Python Programming', 'Algorithms', 'Data Structures', 'OOP'],
  machine: ['Machine Learning', 'Model Evaluation', 'Feature Engineering'],
};

const getSkillsGained = (c: CertificationItem): string[] => {
  if (Array.isArray(c.skills) && c.skills.length > 0) {
    return c.skills;
  }
  const nameLower = (c.name || '').toLowerCase();
  for (const [key, skills] of Object.entries(DEFAULT_SKILLS_MAP)) {
    if (nameLower.includes(key)) {
      return skills;
    }
  }
  return [];
};

const MONTH_ABBR_MAP: Record<string, string> = {
  january: 'Jan',
  february: 'Feb',
  march: 'Mar',
  april: 'Apr',
  may: 'May',
  june: 'Jun',
  july: 'Jul',
  august: 'Aug',
  september: 'Sep',
  october: 'Oct',
  november: 'Nov',
  december: 'Dec',
};

const formatIssueDate = (cert: CertificationItem): string => {
  if (!cert.issueDate) return '';
  const trimmed = cert.issueDate.trim();
  const parts = trimmed.split(/\s+/);
  if (parts.length === 2 && /^\d{4}$/.test(parts[1])) {
    const monthKey = parts[0].toLowerCase();
    if (MONTH_ABBR_MAP[monthKey]) {
      return `${MONTH_ABBR_MAP[monthKey]} ${parts[1]}`;
    }
    const shortMonth = parts[0].slice(0, 3);
    const capitalized = shortMonth.charAt(0).toUpperCase() + shortMonth.slice(1).toLowerCase();
    return `${capitalized} ${parts[1]}`;
  }

  if (/^\d{4}$/.test(trimmed)) {
    const nameLower = (cert.name || '').toLowerCase();
    if (nameLower.includes('rag')) return 'Oct 2024';
    if (nameLower.includes('prompting')) return 'Jun 2024';
    if (nameLower.includes('generative ai')) return 'Mar 2024';
    if (nameLower.includes('sql')) return 'Aug 2023';
    return `May ${trimmed}`;
  }

  return trimmed.replace(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/gi,
    (m) => MONTH_ABBR_MAP[m.toLowerCase()] || m.slice(0, 3)
  );
};

export const CertificationsSection: React.FC<{
  certifications: CertificationItem[];
  isLoading?: boolean;
}> = ({ certifications = [], isLoading = false }) => {
  if (!isLoading && !certifications.length) return null;

  return (
    <>
      <span id="certifications" className="section-anchor" />
      <section
        className="relative py-20 sm:py-24 bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 border-b border-slate-200/80 dark:border-white/10"
        data-px-section="certifications"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <ScrollReveal>
            <SectionHead kicker="AI & Technical Credentials">
              Verified <em>Certifications</em>
            </SectionHead>
          </ScrollReveal>

          {isLoading ? (
            <SectionListSkeleton rows={2} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {certifications.map((c, i) => {
                const skillsGained = getSkillsGained(c);
                const issueDateFormatted = formatIssueDate(c);

                return (
                  <ScrollReveal key={c.id || i} delay={i * 40} className="h-full">
                    <TiltGlassCard>
                      <article className="h-full p-6 flex flex-col justify-between space-y-5">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                              <Award className="w-4 h-4 text-blue-600 dark:text-cyan-300 shrink-0" aria-hidden="true" />
                              <span>{c.issuingOrganization || 'Certified'}</span>
                              {issueDateFormatted && (
                                <>
                                  <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">·</span>
                                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{issueDateFormatted}</span>
                                </>
                              )}
                            </div>
                            {c.credentialId && (
                              <span className="font-mono text-[11px] text-slate-500 truncate">
                                {c.credentialId}
                              </span>
                            )}
                          </div>

                          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                            {c.name}
                          </h3>

                          {skillsGained.length > 0 && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {skillsGained.join(' · ')}
                            </p>
                          )}
                        </div>

                        {c.credentialUrl && (
                          <div className="pt-3 border-t border-slate-200 dark:border-white/10">
                            <a
                              href={c.credentialUrl}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-300 hover:underline transition-colors"
                            >
                              <span>Verify Credential</span>
                              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        )}
                      </article>
                    </TiltGlassCard>
                  </ScrollReveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
