import React, { useMemo } from 'react';
import { Award, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { SectionHead } from '../common/SectionHead';

export const CertificationsSection = ({ certifications = [], isLoading = false }) => {
    const normalized = useMemo(() => {
        if (!Array.isArray(certifications))
            return [];
        return certifications
            .filter((item) => item && typeof item.name === 'string' && item.name.trim().length > 0)
            .map((item, idx) => ({
                ...item,
                _key: item.id || `cert-${idx}`,
                name: item.name.trim(),
                issuingOrganization: (item.issuingOrganization || '').trim(),
                issueDate: (item.issueDate || '').trim(),
                credentialId: (item.credentialId || '').trim(),
                credentialUrl: (item.credentialUrl || '').trim(),
                description: (item.description || '').trim(),
                skills: Array.isArray(item.skills)
                    ? item.skills.map((s) => String(s || '').trim()).filter(Boolean)
                    : [],
            }))
            .sort((a, b) => {
                const ao = typeof a.order === 'number' ? a.order : 999;
                const bo = typeof b.order === 'number' ? b.order : 999;
                return ao - bo;
            });
    }, [certifications]);

    if (!isLoading && normalized.length === 0) {
        return null;
    }

    return (
        <section
            id="certifications"
            className="py-20 sm:py-24 bg-[#F8F9FC] dark:bg-[#090A0F] border-b border-zinc-200/90 dark:border-zinc-800/90"
        >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
                <SectionHead
                    kicker="Verified Learning"
                    lead="Technical certifications, courses, and skill badges earned across cloud, AI, and software engineering."
                >
                    Certifications
                </SectionHead>

                {isLoading && normalized.length === 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[0, 1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="rounded-2xl p-6 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 space-y-3 animate-pulse"
                            >
                                <div className="h-4 w-1/3 rounded bg-zinc-200 dark:bg-zinc-800" />
                                <div className="h-5 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
                                <div className="h-4 w-2/3 rounded bg-zinc-100 dark:bg-zinc-800/60" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 divide-y divide-zinc-200/90 dark:divide-zinc-800/90 md:divide-y-0 border-t border-zinc-200/90 dark:border-zinc-800/90">
                        {normalized.map((cert, idx) => {
                            const metaParts = [
                                cert.issuingOrganization,
                                cert.issueDate,
                                cert.credentialId ? `ID: ${cert.credentialId}` : '',
                            ].filter(Boolean);

                            return (
                                <motion.article
                                    key={cert._key}
                                    initial={{ opacity: 0, y: 12 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.15 }}
                                    transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.2), ease: [0.16, 1, 0.3, 1] }}
                                    className="py-6 flex flex-col justify-between gap-3 md:border-b md:border-zinc-200/90 dark:md:border-zinc-800/90"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0 flex-1 space-y-1.5">
                                            <div className="flex items-center gap-2">
                                                <Award
                                                    className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <h3 className="font-display text-[17px] leading-snug font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
                                                    {cert.name}
                                                </h3>
                                            </div>

                                            {metaParts.length > 0 && (
                                                <p className="font-mono text-xs text-zinc-600 dark:text-zinc-400 tabular-nums leading-relaxed pl-6">
                                                    {metaParts.map((part, pIdx) => (
                                                        <React.Fragment key={`${part}-${pIdx}`}>
                                                            {pIdx > 0 && (
                                                                <span aria-hidden="true" className="mx-1.5 text-zinc-300 dark:text-zinc-600">
                                                                    ·
                                                                </span>
                                                            )}
                                                            <span className={pIdx === 0 && cert.issuingOrganization ? 'text-[#101218] dark:text-[#F4F5F8] font-medium' : ''}>
                                                                {part}
                                                            </span>
                                                        </React.Fragment>
                                                    ))}
                                                </p>
                                            )}

                                            {cert.description && (
                                                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed pl-6">
                                                    {cert.description}
                                                </p>
                                            )}

                                            {cert.skills.length > 0 && (
                                                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed pl-6 pt-0.5">
                                                    {cert.skills.join(' · ')}
                                                </p>
                                            )}
                                        </div>

                                        {cert.credentialUrl && (
                                            <a
                                                href={cert.credentialUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 whitespace-nowrap shrink-0 mt-0.5"
                                                aria-label={`Verify ${cert.name} credential`}
                                            >
                                                <span>Verify</span>
                                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                            </a>
                                        )}
                                    </div>
                                </motion.article>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};
