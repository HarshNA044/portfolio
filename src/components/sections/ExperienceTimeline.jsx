import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useInView } from 'motion/react';
import { getEntityMonogram } from '../../utils/monogram';

const EASE_OUT = [0.22, 1, 0.36, 1];

function normalizeCompare(text) {
    return String(text || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

function shouldShowSummary(summary, highlights = []) {
    const normSummary = normalizeCompare(summary);
    if (!normSummary)
        return false;
    return !highlights.some((point) => {
        const normPoint = normalizeCompare(point);
        if (!normPoint)
            return false;
        return (
            normPoint === normSummary ||
            normPoint.includes(normSummary) ||
            normSummary.includes(normPoint)
        );
    });
}

const TimelineEntry = ({ entry, idx, imgError, onImgError }) => {
    const dotRef = useRef(null);
    const isReached = useInView(dotRef, { once: true, amount: 0.6, margin: '0px 0px -15% 0px' });
    const hasLogo = Boolean(entry.logoUrl && !imgError);
    const monogram = getEntityMonogram(entry.organization, 'EX');
    const displaySummary = shouldShowSummary(entry.summary, entry.highlights);

    return (
        <motion.li
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.28, delay: Math.min(idx * 0.05, 0.16), ease: EASE_OUT }}
            className="relative pl-9 pb-10 last:pb-0"
        >
            {/* Node dot that fills solid blue when reached */}
            <motion.span
                ref={dotRef}
                aria-hidden="true"
                initial={false}
                animate={{
                    scale: isReached ? 1 : 0.88,
                }}
                transition={{ duration: 0.24, ease: EASE_OUT }}
                className={`absolute left-[6px] top-[7px] w-[11px] h-[11px] rounded-full border-2 transition-colors duration-300 ease-out ${
                    isReached
                        ? 'bg-blue-600 dark:bg-blue-500 border-blue-600 dark:border-blue-500'
                        : 'bg-[#FAFAFA] dark:bg-[#0A0A0B] border-zinc-300 dark:border-zinc-700'
                }`}
            />

            {/* Unboxed editorial timeline content */}
            <div className="space-y-3 border-b border-zinc-200 dark:border-zinc-800 pb-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                        {hasLogo ? (
                            <div className="w-8 h-8 rounded-md bg-white border border-zinc-200 dark:border-zinc-700 p-1 flex items-center justify-center shrink-0 mt-0.5">
                                <img
                                    src={entry.logoUrl}
                                    alt={entry.organization}
                                    className="w-full h-full object-contain"
                                    onError={onImgError}
                                />
                            </div>
                        ) : (
                            <span
                                aria-hidden="true"
                                className="w-8 h-8 rounded-md bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-[10px] font-medium text-zinc-600 dark:text-zinc-400 flex items-center justify-center shrink-0 mt-0.5"
                            >
                                {monogram}
                            </span>
                        )}

                        <div className="min-w-0 space-y-0.5">
                            <h4 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5] leading-snug">
                                {entry.title}
                            </h4>
                            <p className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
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

                {displaySummary && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {entry.summary}
                    </p>
                )}

                {entry.highlights.length > 0 && (
                    <ul className="space-y-1.5 text-sm text-zinc-600 dark:text-zinc-400 list-disc pl-5 marker:text-zinc-400 dark:marker:text-zinc-600">
                        {entry.highlights.slice(0, 4).map((point, pIdx) => (
                            <li key={pIdx} className="leading-relaxed">
                                {point}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </motion.li>
    );
};

export const ExperienceTimeline = ({ entries }) => {
    const containerRef = useRef(null);
    const [imgErrors, setImgErrors] = useState({});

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

            {/* Foreground solid blue scroll-filling line */}
            <motion.div
                aria-hidden="true"
                style={{ scaleY, transformOrigin: 'top' }}
                className="absolute left-[11px] top-2 bottom-2 w-[2px] -ml-[0.5px] bg-blue-600 dark:bg-blue-500 will-change-transform"
            />

            <ol>
                {entries.map((entry, idx) => (
                    <TimelineEntry
                        key={entry.id}
                        entry={entry}
                        idx={idx}
                        imgError={Boolean(imgErrors[entry.id])}
                        onImgError={() => setImgErrors((prev) => ({ ...prev, [entry.id]: true }))}
                    />
                ))}
            </ol>
        </div>
    );
};
