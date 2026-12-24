import React from 'react';
import { Trophy, ExternalLink, FileText } from 'lucide-react';
import { SectionHead } from '../common/SectionHead';
import { AchievementItem } from '../../types/portfolio';
import { ScrollReveal, TiltGlassCard } from '../common/MotionPrimitives';
import { SkeletonImage, SectionListSkeleton } from '../common/Skeleton';

export const AchievementsSection: React.FC<{
  achievements: AchievementItem[];
  isLoading?: boolean;
}> = ({ achievements = [], isLoading = false }) => {
  if (!isLoading && (!achievements || achievements.length === 0)) return null;
  const sorted = [...achievements].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <>
      <span id="achievements" className="section-anchor" />
      <section
        className="relative py-20 sm:py-24 bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100"
        data-px-section="achievements"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <ScrollReveal>
            <SectionHead kicker="Competitions & Recognition">
              Developer <em>Milestones</em>
            </SectionHead>
          </ScrollReveal>

          {isLoading ? (
            <SectionListSkeleton rows={2} />
          ) : (
            <div
              className={`grid gap-5 ${
                sorted.length === 1
                  ? 'grid-cols-1'
                  : sorted.length === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {sorted.map((item, idx) => {
                const certUrl = item.documentUrl || (item as any).certificateUrl;
                const projUrl = (item as any).projectUrl || item.externalUrl;

                return (
                  <ScrollReveal key={item.id || idx} delay={idx * 50} className="h-full">
                    <TiltGlassCard>
                      <article className="h-full p-6 flex flex-col justify-between space-y-5">
                        <div className="space-y-3">
                          {item.imageUrl?.trim() && (
                            <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 mb-4">
                              <SkeletonImage
                                src={item.imageUrl}
                                alt={item.title}
                                loading="lazy"
                                className="w-full h-full"
                              />
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-fuchsia-300">
                              <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>{item.positionOrResult || 'Milestone'}</span>
                            </span>
                            {item.date && (
                              <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                {item.date}
                              </span>
                            )}
                          </div>

                          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                            {item.title}
                          </h3>

                          {item.organization && (
                            <p className="text-xs font-medium text-blue-600 dark:text-cyan-300/90">
                              {item.organization}
                            </p>
                          )}

                          {item.description && (
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                        </div>

                        {(certUrl || projUrl) && (
                          <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center gap-4 text-xs font-semibold text-blue-600 dark:text-cyan-300">
                            {certUrl && (
                              <a
                                href={certUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 hover:underline transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Certificate</span>
                              </a>
                            )}
                            {projUrl && (
                              <a
                                href={projUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 hover:underline transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>View Project</span>
                              </a>
                            )}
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
