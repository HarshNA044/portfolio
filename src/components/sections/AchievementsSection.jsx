import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import { motion } from 'motion/react';
import { SectionHead } from '../common/SectionHead';

const EASE_OUT = [0.22, 1, 0.36, 1];

const CERT_ITEM_REGEX = /\b(certif(?:ied|ication|icate)|skill\s+badge|course\s+via|coursera|udemy|simplilearn)\b/i;
const AWARD_ITEM_REGEX = /\b(finalist|semi[\s-]?finalist|winner|runner[\s-]?up|place|rank|prize|medal|hackathon|competition|scholarship|awarded|honored|honour)\b/i;

function isCertificateEntry(item) {
    const textBlob = `${item?.title || ''} ${item?.description || ''} ${item?.positionOrResult || ''}`;
    return CERT_ITEM_REGEX.test(textBlob) && !AWARD_ITEM_REGEX.test(textBlob);
}

function formatIndex(idx) {
    return String(idx + 1).padStart(2, '0');
}

export const AchievementsSection = ({ achievements = [], isLoading = false }) => {
    const [expandedIds, setExpandedIds] = useState(() => new Set());

    const normalized = useMemo(() => {
        if (!Array.isArray(achievements))
            return [];
        return achievements
            .filter((item) => item && typeof item.title === 'string' && item.title.trim().length > 0 && !isCertificateEntry(item))
            .map((item, idx) => ({
                ...item,
                _key: item.id || `ach-${idx}`,
                title: item.title.trim(),
                organization: (item.organization || '').trim(),
                date: (item.date || '').trim(),
                positionOrResult: (item.positionOrResult || '').trim(),
                description: (item.description || '').trim(),
                externalUrl: (item.externalUrl || '').trim(),
            }))
            .sort((a, b) => {
                const ao = typeof a.order === 'number' ? a.order : 999;
                const bo = typeof b.order === 'number' ? b.order : 999;
                return ao - bo;
            });
    }, [achievements]);

    const toggleExpand = (key) => {
        setExpandedIds((prev) => {
            const next = new Set(prev);
            if (next.has(key))
                next.delete(key);
            else
                next.add(key);
            return next;
        });
    };

    if (!isLoading && normalized.length === 0) {
        return null;
    }

    return (
        <section
            id="achievements"
            className="py-20 sm:py-28 bg-[#FAFAFA] dark:bg-[#0A0A0B] border-b border-zinc-200 dark:border-zinc-800"
        >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
                <SectionHead>
                    Achievements
                </SectionHead>

                {isLoading && normalized.length === 0 ? (
                    <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-b border-zinc-200 dark:border-zinc-800">
                        {[0, 1].map((i) => (
                            <div key={i} className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 animate-pulse">
                                <div className="md:col-span-3 h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
                                <div className="md:col-span-9 space-y-3">
                                    <div className="h-5 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
                                    <div className="h-4 w-full rounded bg-zinc-100 dark:bg-zinc-800/60" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <ol className="divide-y divide-zinc-200 dark:divide-zinc-800 border-b border-zinc-200 dark:border-zinc-800">
                        {normalized.map((item, idx) => {
                            const isLong = item.description.length > 200;
                            const isExpanded = expandedIds.has(item._key);
                            const displayDescription = isLong && !isExpanded
                                ? `${item.description.slice(0, 196).replace(/\s+\S*$/, '').trim()}...`
                                : item.description;
                            const metaParts = [item.positionOrResult, item.organization].filter(Boolean);

                            return (
                                <motion.li
                                    key={item._key}
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.16), ease: EASE_OUT }}
                                    className="py-8 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-start"
                                >
                                    <div className="md:col-span-3 flex items-center md:flex-col md:items-start gap-3 md:gap-1 font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                                        <span>{formatIndex(idx)}</span>
                                        {item.date && <span>{item.date}</span>}
                                    </div>

                                    <div className="md:col-span-9 space-y-2.5">
                                        <div className="flex flex-wrap items-baseline justify-between gap-4">
                                            <h3 className="font-display text-xl sm:text-[1.35rem] leading-snug font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5]">
                                                {item.title}
                                            </h3>

                                            {item.externalUrl && (
                                                <a
                                                    href={item.externalUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                                                >
                                                    <span>View link</span>
                                                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                                </a>
                                            )}
                                        </div>

                                        {metaParts.length > 0 && (
                                            <p className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                                                {metaParts.map((part, pIdx) => (
                                                    <React.Fragment key={`${part}-${pIdx}`}>
                                                        {pIdx > 0 && (
                                                            <span aria-hidden="true" className="mx-1.5 text-zinc-300 dark:text-zinc-600">
                                                                ·
                                                            </span>
                                                        )}
                                                        <span className={pIdx === 0 && item.positionOrResult ? 'text-blue-600 dark:text-blue-400 font-medium' : ''}>
                                                            {part}
                                                        </span>
                                                    </React.Fragment>
                                                ))}
                                            </p>
                                        )}

                                        {displayDescription && (
                                            <p className="text-[15px] text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                                                {displayDescription}
                                            </p>
                                        )}

                                        {isLong && (
                                            <button
                                                type="button"
                                                onClick={() => toggleExpand(item._key)}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-[#111113] dark:text-[#F4F4F5] hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer pt-1"
                                            >
                                                <span>{isExpanded ? 'Show less' : 'Read more'}</span>
                                                {isExpanded ? (
                                                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                                                ) : (
                                                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </motion.li>
                            );
                        })}
                    </ol>
                )}
            </div>
        </section>
    );
};
