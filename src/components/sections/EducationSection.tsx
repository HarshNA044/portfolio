import React, { useState, useEffect } from 'react';
import { MapPin, BookOpen } from 'lucide-react';
import { SectionHead } from '../common/SectionHead';
import { EducationItem } from '../../types/portfolio';
import { getEntityMonogram } from '../../utils/monogram';
import { ScrollReveal } from '../common/MotionPrimitives';
import { SectionListSkeleton } from '../common/Skeleton';

export const EducationSection: React.FC<{
  education: EducationItem[];
  isLoading?: boolean;
}> = ({ education = [], isLoading = false }) => {
  const [imgErrorMap, setImgErrorMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setImgErrorMap({});
  }, [education]);

  if (!isLoading && !education.length) return null;

  return (
    <>
      <span id="education" className="section-anchor" />
      <section
        className="relative py-20 sm:py-24 bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 border-b border-slate-200/80 dark:border-white/10"
        data-px-section="education"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <ScrollReveal>
            <SectionHead kicker="Computer Science Coursework">
              Academic <em>Foundation</em>
            </SectionHead>
          </ScrollReveal>

          {isLoading ? (
            <SectionListSkeleton rows={2} />
          ) : (
            <ScrollReveal delay={60}>
              <div className="surface-card rounded-2xl divide-y divide-slate-200 dark:divide-white/10">
                {education.map((item, idx) => {
                  const startY = item.startYear || '';
                  const endY = item.endYear || 'Present';
                  const dates = startY ? `${startY} – ${endY}` : endY;
                  const degreeField = [item.degree, item.fieldOfStudy].filter(Boolean).join(', ');
                  const monogram = getEntityMonogram(item.institution, 'ACAD');
                  const hasValidLogo = item.logoUrl && !imgErrorMap[item.id || idx];

                  return (
                    <article
                      key={item.id || idx}
                      className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
                    >
                      {/* Left Institution & Dates Column */}
                      <div className="lg:col-span-4 flex items-start gap-4">
                        <div
                          className="w-14 h-14 rounded-xl border border-slate-200 dark:border-white/15 bg-white overflow-hidden shrink-0 flex items-center justify-center p-1.5"
                          aria-hidden="true"
                        >
                          {hasValidLogo ? (
                            <img
                              src={item.logoUrl}
                              alt={item.institution}
                              className="w-full h-full object-contain"
                              onError={() => setImgErrorMap((prev) => ({ ...prev, [item.id || idx]: true }))}
                            />
                          ) : (
                            <span className="font-display text-sm font-bold text-indigo-600" title={item.institution}>
                              {monogram}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums block">
                            {dates}
                          </span>
                          {item.level && (
                            <p className="text-xs font-medium text-blue-600 dark:text-cyan-300">{item.level}</p>
                          )}
                          {item.location && (
                            <p className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                              <MapPin className="w-3.5 h-3.5 shrink-0 text-indigo-600/80 dark:text-indigo-300/80" aria-hidden="true" />
                              <span>{item.location}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Degree, GPA & Core CS Coursework */}
                      <div className="lg:col-span-8 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                            {item.institution}
                          </h3>
                          {item.grade && (
                            <span className="font-mono text-xs font-semibold text-blue-600 dark:text-cyan-300 tabular-nums shrink-0">
                              {item.grade}
                            </span>
                          )}
                        </div>

                        {degreeField && (
                          <p className="text-sm sm:text-base font-medium text-indigo-700 dark:text-indigo-200">
                            {degreeField}
                          </p>
                        )}

                        {item.description && (
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.description}
                          </p>
                        )}

                        {item.relevantCoursework && item.relevantCoursework.length > 0 && (
                          <div className="pt-3 border-t border-slate-200 dark:border-white/10">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
                              <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-300" aria-hidden="true" />
                              <span>Core Computer Science Coursework</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {item.relevantCoursework.map((course, cIdx) => (
                                <div
                                  key={cIdx}
                                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-800 dark:text-slate-200"
                                >
                                  <span className="font-mono text-[11px] text-blue-600 dark:text-cyan-300 tabular-nums">
                                    {String(cIdx + 1).padStart(2, '0')}
                                  </span>
                                  <span>{course}</span>
                                </div>
                              ))}
                            </div>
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
