import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Download, FileText, Loader2, X } from 'lucide-react';

const EASE_OUT = [0.22, 1, 0.36, 1];

function toPreviewUrl(url) {
    const raw = String(url || '').trim();
    if (!raw)
        return '';
    if (raw.startsWith('/api/resume/download-active')) {
        return raw.includes('?') ? `${raw}&inline=1` : `${raw}?inline=1`;
    }
    const driveMatch = raw.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
    if (driveMatch && driveMatch[1]) {
        return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
    }
    return raw;
}

function isImageUrl(url) {
    const raw = String(url || '').trim().toLowerCase();
    return raw.startsWith('data:image/') || /\.(png|jpe?g|webp|gif)(\?|#|$)/.test(raw);
}

function dataUrlToBlobUrl(dataUrl) {
    const match = String(dataUrl || '').match(/^data:([^;]+);base64,(.+)$/);
    if (!match)
        return null;
    const mime = match[1] || 'application/pdf';
    const binary = atob(match[2]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mime });
    return URL.createObjectURL(blob);
}

export const ResumePreviewModal = ({
    isOpen,
    onClose,
    resumeUrl,
    fallbackDataUrl = '',
    fileName = 'Harsh_Resume.pdf',
}) => {
    const [resolvedPreviewUrl, setResolvedPreviewUrl] = useState('');
    const [resolvedDownloadUrl, setResolvedDownloadUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState('');

    const isImage = useMemo(() => isImageUrl(resolvedPreviewUrl || resumeUrl), [resolvedPreviewUrl, resumeUrl]);

    useEffect(() => {
        if (!isOpen)
            return;
        let cancelled = false;
        let createdObjectUrl = null;

        const resolveSource = async () => {
            setLoading(true);
            setLoadError('');

            const candidates = [
                resumeUrl,
                fallbackDataUrl,
                '/api/resume/download-active',
            ].filter(Boolean);

            const seen = new Set();
            const uniqueCandidates = candidates.filter((c) => {
                if (seen.has(c))
                    return false;
                seen.add(c);
                return true;
            });

            for (const candidate of uniqueCandidates) {
                if (candidate.startsWith('data:')) {
                    try {
                        const blobUrl = dataUrlToBlobUrl(candidate);
                        if (!blobUrl)
                            continue;
                        if (cancelled) {
                            URL.revokeObjectURL(blobUrl);
                            return;
                        }
                        createdObjectUrl = blobUrl;
                        setResolvedPreviewUrl(blobUrl);
                        setResolvedDownloadUrl(blobUrl);
                        setLoading(false);
                        return;
                    }
                    catch {
                        continue;
                    }
                }

                // For external links (e.g. Google Drive), use directly without CORS HEAD probe
                if (/^https?:\/\//i.test(candidate) && !candidate.startsWith(window.location.origin)) {
                    if (!cancelled) {
                        setResolvedPreviewUrl(toPreviewUrl(candidate));
                        setResolvedDownloadUrl(candidate);
                        setLoading(false);
                    }
                    return;
                }

                // Verify local server PDF exists and is actually a PDF/image (not SPA HTML fallback)
                try {
                    const testUrl = toPreviewUrl(candidate);
                    const res = await fetch(testUrl, { method: 'HEAD' });
                    const contentType = (res.headers.get('content-type') || '').toLowerCase();
                    if (res.ok && !contentType.includes('text/html')) {
                        if (!cancelled) {
                            setResolvedPreviewUrl(testUrl);
                            setResolvedDownloadUrl(candidate);
                            setLoading(false);
                        }
                        return;
                    }
                }
                catch {
                    // Try next fallback candidate
                }
            }

            if (!cancelled) {
                setResolvedPreviewUrl('');
                setResolvedDownloadUrl('');
                setLoadError('Your uploaded resume PDF could not be found. Please re-upload it in the Admin dashboard.');
                setLoading(false);
            }
        };

        resolveSource();

        return () => {
            cancelled = true;
            if (createdObjectUrl) {
                URL.revokeObjectURL(createdObjectUrl);
            }
        };
    }, [isOpen, resumeUrl, fallbackDataUrl]);

    useEffect(() => {
        if (!isOpen)
            return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    const handleDownload = () => {
        const target = resolvedDownloadUrl || resumeUrl;
        if (!target)
            return;
        const a = document.createElement('a');
        a.href = target;
        a.download = fileName || 'Harsh_Resume.pdf';
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    if (typeof document === 'undefined') {
        return null;
    }

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="resume-modal-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    onClick={onClose}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Resume preview"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-sm"
                >
                    <motion.div
                        key="resume-modal-panel"
                        initial={{ opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.98 }}
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-4xl h-[86vh] max-h-[860px] flex flex-col rounded-2xl bg-[#FAFAFA] dark:bg-[#0F1014] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
                    >
                        {/* Modal Header */}
                        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14151B]">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <FileText className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" aria-hidden="true" />
                                <h2 className="font-display text-sm sm:text-base font-semibold text-[#111113] dark:text-[#F4F4F5] truncate">
                                    {fileName || 'Resume'}
                                </h2>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={handleDownload}
                                    disabled={!resolvedDownloadUrl}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111113] hover:bg-zinc-800 dark:bg-[#F4F4F5] dark:hover:bg-zinc-200 text-white dark:text-[#0A0A0B] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                                >
                                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Download</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={onClose}
                                    aria-label="Close resume preview"
                                    title="Close"
                                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#191B22] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                                >
                                    <X className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </div>
                        </div>

                        {/* Preview Body */}
                        <div className="flex-1 min-h-0 bg-zinc-100 dark:bg-[#0A0A0B]">
                            {loading ? (
                                <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
                                    <Loader2 className="w-6 h-6 text-zinc-500 animate-spin" aria-hidden="true" />
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                        Loading resume preview...
                                    </p>
                                </div>
                            ) : loadError || !resolvedPreviewUrl ? (
                                <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
                                    <FileText className="w-8 h-8 text-zinc-400" aria-hidden="true" />
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md">
                                        {loadError || 'No resume file is available to preview yet.'}
                                    </p>
                                </div>
                            ) : isImage ? (
                                <div className="h-full w-full overflow-auto flex items-center justify-center p-4">
                                    <img
                                        src={resolvedPreviewUrl}
                                        alt={fileName || 'Resume preview'}
                                        className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
                                    />
                                </div>
                            ) : (
                                <iframe
                                    src={resolvedPreviewUrl}
                                    title={fileName || 'Resume preview'}
                                    className="w-full h-full border-0 bg-white"
                                />
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
};
