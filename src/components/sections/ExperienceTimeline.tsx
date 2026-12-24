import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { getEntityMonogram } from '../../utils/monogram';

export interface TimelineEntry {
  id: string;
  title: string;
  organization: string;
  period: string;
  summary: string;
  highlights: string[];
  logoUrl?: string;
}

interface ExperienceTimelineProps {
  entries: TimelineEntry[];
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const ExperienceTimeline: React.FC<ExperienceTimelineProps> = ({ entries }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setImgErrors({});
  }, [entries]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.55'],
  });

  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  if (entries.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        No experience or education entries added yet.
      </p>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Background 1px vertical track line */}
      <div
        aria-hidden="true"
        className="absolute left-[11px] top-2 bottom-2 w-px bg-zinc-200 dark:bg-zinc-800"
      />

      {/* Foreground gradient scroll-animated line */}
      <motion.div
        aria-hidden="true"
        style={{ scaleY, transformOrigin: 'top' }}
        className="absolute left-[11px] top-2 bottom-2 w-px bg-gradient-to-b from-blue-500 to-violet-500 will-change-transform"
      />

      <ol className="space-y-6">
        {entries.map((entry, idx) => {
          const hasLogo = Boolean(entry.logoUrl && !imgErrors[entry.id]);
          const monogram = getEntityMonogram(entry.organization, 'EX');

          return (
            <motion.li
              key={entry.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.38, delay: Math.min(idx * 0.06, 0.24), ease: EASE_OUT }}
              className="relative pl-10"
            >
              {/* Circular node dot centered on line */}
              <span
                aria-hidden="true"
                className="absolute left-[6px] top-6 w-[11px] h-[11px] rounded-full bg-white dark:bg-[#090A0F] border-2 border-blue-500 shadow-sm shadow-blue-500/30"
              />

              {/* Elevated rounded-2xl surface card */}
              <div className="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 space-y-3 shadow-sm shadow-black/[0.02] dark:shadow-black/25">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-start gap-3 min-w-0">
                    {hasLogo ? (
                      <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 dark:border-zinc-700 p-1 flex items-center justify-center shrink-0 mt-0.5">
                        <img
                          src={entry.logoUrl}
                          alt={entry.organization}
                          className="w-full h-full object-contain"
                          onError={() =>
                            setImgErrors((prev) => ({ ...prev, [entry.id]: true }))
                          }
                        />
                      </div>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="w-8 h-8 rounded-lg bg-zinc-50 dark:bg-[#141722] border border-zinc-200/90 dark:border-zinc-800 font-mono text-[10px] font-medium text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5"
                      >
                        {monogram}
                      </span>
                    )}

                    <div className="min-w-0 space-y-0.5">
                      <h4 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8] leading-snug">
                        {entry.title}
                      </h4>
                      <p className="font-mono text-xs text-blue-600 dark:text-blue-400">
                        {entry.organization}
                      </p>
                    </div>
                  </div>

                  {entry.period && (
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums whitespace-nowrap">
                      {entry.period}
                    </span>
                  )}
                </div>

                {entry.summary && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {entry.summary}
                  </p>
                )}

                {entry.highlights.length > 0 && (
                  <ul className="space-y-1.5 text-sm text-zinc-600 dark:text-zinc-400 list-disc pl-5 marker:text-blue-600 dark:marker:text-blue-400">
                    {entry.highlights.slice(0, 3).map((point, pIdx) => (
                      <li key={pIdx} className="leading-relaxed">
                        {point}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
};
