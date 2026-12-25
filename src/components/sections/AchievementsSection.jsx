import React, { useMemo, useState } from 'react';
import { Trophy, ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import { motion } from 'motion/react';
import { SectionHead } from '../common/SectionHead';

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

    const gridCols = normalized.length === 1
        ? 'grid-cols-1 max-w-2xl'
        : normalized.length === 2
            ? 'grid-cols-1 md:grid-cols-2'
            : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

    return (
        <section
            id="achievements"
            className="py-20 sm:py-24 bg-[#F8F9FC] dark:bg-[#090A0F] border-b border-zinc-200/90 dark:border-zinc-800/90"
        >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
                <SectionHead
                    kicker="Honors & Recognition"
                    lead="Competition milestones, awards, and notable accomplishments synced from my resume."
                >
                    Achievements
                </SectionHead>

                {isLoading && normalized.length === 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[0, 1, 2].map((i) => (
                            <div
                                key={i}
                                className="rounded-2xl p-6 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 space-y-4 animate-pulse"
                            >
                                <div className="h-3 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
                                <div className="h-5 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
                                <div className="h-4 w-full rounded bg-zinc-100 dark:bg-zinc-800/60" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className={`grid ${gridCols} gap-6 items-stretch`}>
                        {normalized.map((item, idx) => {
                            const isLong = item.description.length > 165;
                            const isExpanded = expandedIds.has(item._key);
                            const displayDescription = isLong && !isExpanded
                                ? `${item.description.slice(0, 162).replace(/\s+\S*$/, '').trim()}...`
                                : item.description;
                            const metaParts = [item.positionOrResult, item.organization, item.date].filter(Boolean);

                            return (
                                <motion.article
                                    key={item._key}
                                    initial={{ opacity: 0, y: 14 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.32, delay: Math.min(idx * 0.04, 0.24), ease: [0.16, 1, 0.3, 1] }}
                                    className="flex flex-col rounded-2xl p-6 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 shadow-sm shadow-black/[0.02] dark:shadow-black/25 hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-colors"
                                >
                                    <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-zinc-100 dark:border-zinc-800/80">
                                        <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                                            {formatIndex(idx)}
                                        </span>
                                        <Trophy
                                            className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                                            aria-hidden="true"
                                        />
                                    </div>

                                    <h3 className="font-display text-[17px] leading-snug font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
                                        {item.title}
                                    </h3>

                                    {metaParts.length > 0 && (
                                        <p className="mt-2 font-mono text-xs text-zinc-600 dark:text-zinc-400 tabular-nums leading-relaxed">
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
                                        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed flex-1">
                                            {displayDescription}
                                        </p>
                                    )}

                                    {(isLong || item.externalUrl) && (
                                        <div className="mt-4 pt-3.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                                            {isLong ? (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleExpand(item._key)}
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                                >
                                                    <span>{isExpanded ? 'Show less' : 'Read more'}</span>
                                                    {isExpanded ? (
                                                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                                                    ) : (
                                                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                                    )}
                                                </button>
                                            ) : (
                                                <span />
                                            )}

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
                                    )}
                                </motion.article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};
