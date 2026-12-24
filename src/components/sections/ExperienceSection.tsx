import React, { useState, useEffect } from 'react';
import { MapPin, Calendar } from 'lucide-react';
import { SectionHead } from '../common/SectionHead';
import { ExperienceItem } from '../../types/portfolio';
import { getEntityMonogram } from '../../utils/monogram';
import { ScrollReveal } from '../common/MotionPrimitives';
import { SectionListSkeleton } from '../common/Skeleton';

const formatExperienceDate = (startDate?: string, endDate?: string) => {
  if (!startDate && !endDate) return '';
  const isPresent = !endDate || endDate.toLowerCase() === 'present' || endDate.toLowerCase() === 'now';
  const endText = isPresent ? 'Present' : endDate;
  const dateStr = startDate ? `${startDate} – ${endText}` : endText;

  try {
    const parseDate = (dStr: string) => {
      if (dStr.toLowerCase() === 'present' || dStr.toLowerCase() === 'now') return new Date();
      const parts = dStr.trim().split(/\s+/);
      if (parts.length === 2) {
        const monthNames = [
          'january', 'february', 'march', 'april', 'may', 'june',
          'july', 'august', 'september', 'october', 'november', 'december',
        ];
        const mIdx = monthNames.findIndex((m) => m.startsWith(parts[0].toLowerCase()));
        const year = parseInt(parts[1], 10);
        if (mIdx !== -1 && !isNaN(year)) {
          return new Date(year, mIdx, 1);
        }
      }
      const parsed = new Date(dStr);
      return isNaN(parsed.getTime()) ? null : parsed;
    };

    if (startDate) {
      const s = parseDate(startDate);
      const e = parseDate(endText);
      if (s && e) {
        const diffMonths = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
        if (diffMonths > 0) {
          const yrs = Math.floor(diffMonths / 12);
          const mos = diffMonths % 12;
          const durParts: string[] = [];
          if (yrs > 0) durParts.push(`${yrs} ${yrs === 1 ? 'yr' : 'yrs'}`);
          if (mos > 0) durParts.push(`${mos} ${mos === 1 ? 'mo' : 'mos'}`);
          if (durParts.length > 0) {
            return `${dateStr} · ${durParts.join(' ')}`;
          }
        }
      }
    }
  } catch {
    // fallback
  }

  return dateStr;
};

export const ExperienceSection: React.FC<{
  experience: ExperienceItem[];
  isLoading?: boolean;
}> = ({ experience = [], isLoading = false }) => {
  const [imgErrorMap, setImgErrorMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setImgErrorMap({});
  }, [experience]);

  if (!isLoading && !experience.length) return null;

  return (
    <>
      <span id="experience" className="section-anchor" />
      <section
        className="relative py-20 sm:py-24 bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 border-b border-slate-200/80 dark:border-white/10"
        data-px-section="experience"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <ScrollReveal>
            <SectionHead kicker="Industry & Campus Leadership">
              Work <em>Experience</em>
            </SectionHead>
          </ScrollReveal>

          {isLoading ? (
            <SectionListSkeleton rows={2} />
          ) : (
            <ScrollReveal delay={60}>
              <div className="rounded-2xl surface-card divide-y divide-slate-200 dark:divide-white/10">
                {experience.map((item, idx) => {
                  const dateDisplay = formatExperienceDate(item.startDate, item.endDate);
                  const monogram = getEntityMonogram(item.organization, 'EXP');
                  const hasValidLogo = item.logoUrl && !imgErrorMap[item.id || idx];
                  const bulletPoints =
                    item.responsibilities && item.responsibilities.length > 0
                      ? item.responsibilities
                      : ((item as any).highlights || []);

                  return (
                    <article
                      key={item.id || idx}
                      className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
                    >
                      {/* Left Organization & Metadata Column */}
                      <div className="lg:col-span-4 flex items-start gap-4">
                        <div
                          className="w-12 h-12 rounded-xl border border-slate-200 dark:border-white/15 bg-white overflow-hidden shrink-0 flex items-center justify-center p-1.5"
                          aria-hidden="true"
                        >
                          {hasValidLogo ? (
                            <img
                              src={item.logoUrl}
                              alt={item.organization}
                              className="w-full h-full object-contain"
                              onError={() => setImgErrorMap((prev) => ({ ...prev, [item.id || idx]: true }))}
                            />
                          ) : (
                            <span className="font-display text-xs font-bold text-indigo-600" title={item.organization}>
                              {monogram}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 space-y-1.5">
                          <p className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
                            {item.organization}
                          </p>
                          {item.employmentType && (
                            <p className="text-xs font-medium text-blue-600 dark:text-cyan-300">
                              {item.employmentType}
                            </p>
                          )}
                          <div className="space-y-1 pt-1 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                            {dateDisplay && (
                              <div className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 shrink-0 text-blue-600/80 dark:text-cyan-300/80" aria-hidden="true" />
                                <span>{dateDisplay}</span>
                              </div>
                            )}
                            {item.location && (
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 shrink-0 text-indigo-600/80 dark:text-indigo-300/80" aria-hidden="true" />
                                <span>{item.location}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Role & Impact Narrative Column */}
                      <div className="lg:col-span-8 space-y-3">
                        <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                          {item.role}
                        </h3>

                        {item.description && (
                          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.description}
                          </p>
                        )}

                        {bulletPoints.length > 0 && (
                          <ul className="space-y-1.5 pt-1 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5 marker:text-blue-600 dark:marker:text-cyan-300">
                            {bulletPoints.map((point: string, i: number) => (
                              <li key={i} className="leading-relaxed">{point}</li>
                            ))}
                          </ul>
                        )}

                        {item.technologies && item.technologies.length > 0 && (
                          <div className="pt-2 text-xs text-slate-600 dark:text-slate-300">
                            <span className="font-semibold text-blue-600 dark:text-cyan-300">Stack:</span>{' '}
                            <span className="font-mono">{item.technologies.join(' · ')}</span>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>
    </>
  );
};
