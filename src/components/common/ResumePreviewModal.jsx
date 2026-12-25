import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Download, FileText, Loader2, Minus, Plus, X } from 'lucide-react';

const EASE_OUT = [0.22, 1, 0.36, 1];
const MAX_CANVAS_PIXELS = 4_000_000;

function ensurePdfFilename(name) {
    const cleaned = String(name || 'Harsh_Resume.pdf')
        .replace(/[\\/:*?"<>|\r\n]/g, '_')
        .trim();
    if (!cleaned)
        return 'Harsh_Resume.pdf';
    return cleaned;
}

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

function isGoogleDriveUrl(url) {
    return /drive\.google\.com\/file\/d\//i.test(String(url || ''));
}

function isImageUrl(url) {
    const raw = String(url || '').trim().toLowerCase();
    return raw.startsWith('data:image/') || /\.(png|jpe?g|webp|gif)(\?|#|$)/.test(raw);
}

function dataUrlToBytes(dataUrl) {
    const match = String(dataUrl || '').match(/^data:([^;]+);base64,([\s\S]+)$/);
    if (!match)
        return null;
    const mime = (match[1] || 'application/pdf').trim();
    const cleanBase64 = match[2].replace(/\s+/g, '');
    const binary = atob(cleanBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return { bytes, mime };
}

function isLikelyPdfBytes(bytes) {
    if (!bytes || bytes.length < 4)
        return false;
    // Check for "%PDF" signature within first 1024 bytes (some PDFs have leading whitespace/BOM)
    const searchLen = Math.min(bytes.length - 3, 1024);
    for (let i = 0; i < searchLen; i++) {
        if (bytes[i] === 0x25 && bytes[i + 1] === 0x50 && bytes[i + 2] === 0x44 && bytes[i + 3] === 0x46) {
            return true;
        }
    }
    return false;
}

function triggerDownload(url, fileName, isExternal = false) {
    if (!url)
        return;
    const safeName = ensurePdfFilename(fileName);
    const a = document.createElement('a');
    a.href = url;
    if (isExternal) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
    }
    else {
        a.download = safeName;
    }
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    // Defer removal so mobile browsers (iOS Safari / Android Chrome) finish starting the download
    window.setTimeout(() => {
        if (a.parentNode) {
            a.parentNode.removeChild(a);
        }
    }, 1500);
}

/**
 * Renders every PDF page directly onto high-DPI <canvas> elements via pdfjs-dist.
 * Works reliably across iOS Safari, Android Chrome, in-app WebViews, and desktop browsers
 * where PDF <iframe> embeds show a blank screen or fail to scroll.
 */
const PdfCanvasViewer = ({ pdfBytes, zoom, onPageCount, onRenderError }) => {
    const containerRef = useRef(null);
    const onPageCountRef = useRef(onPageCount);
    const onRenderErrorRef = useRef(onRenderError);
    onPageCountRef.current = onPageCount;
    onRenderErrorRef.current = onRenderError;

    const [containerWidth, setContainerWidth] = useState(0);
    const [rendering, setRendering] = useState(true);
    const [pageCanvasesReady, setPageCanvasesReady] = useState(0);

    // Measure available container width for crisp fit-to-width rendering on phones & desktops
    useEffect(() => {
        const el = containerRef.current;
        if (!el)
            return;

        const measure = () => {
            const rect = el.getBoundingClientRect();
            const pad = window.innerWidth < 640 ? 16 : 32;
            const nextWidth = Math.max(240, Math.floor(rect.width - pad));
            setContainerWidth((prev) => (Math.abs(prev - nextWidth) > 8 ? nextWidth : prev));
        };

        measure();
        let observer = null;
        if (typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(measure);
            observer.observe(el);
        }
        window.addEventListener('resize', measure, { passive: true });
        return () => {
            if (observer)
                observer.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, []);

    useEffect(() => {
        if (!pdfBytes || !containerWidth || !containerRef.current)
            return;

        let cancelled = false;
        let loadingTask = null;
        let pdfDoc = null;
        const activeRenderTasks = [];
        const host = containerRef.current;

        const renderPages = async () => {
            setRendering(true);
            try {
                const pdfjsLib = await import('pdfjs-dist');
                if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
                    const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
                    pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
                }

                // Always pass a fresh copy so pdf.js worker transfer cannot detach caller's buffer
                const dataCopy = new Uint8Array(pdfBytes.slice(0));
                loadingTask = pdfjsLib.getDocument({
                    data: dataCopy,
                    useSystemFonts: true,
                });

                pdfDoc = await loadingTask.promise;
                if (cancelled)
                    return;

                onPageCountRef.current?.(pdfDoc.numPages);

                // Render into a detached fragment first so the UI stays clean during resize/zoom
                const fragment = document.createDocumentFragment();
                const maxLogicalWidth = Math.min(containerWidth, 920);

                for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
                    const page = await pdfDoc.getPage(pageNum);
                    if (cancelled)
                        return;

                    const baseViewport = page.getViewport({ scale: 1 });
                    const fitScale = maxLogicalWidth / baseViewport.width;
                    const scale = fitScale * zoom;
                    const viewport = page.getViewport({ scale });

                    // Cap device pixel ratio to avoid exceeding iOS Safari's canvas memory limits
                    const rawDpr = Math.min(window.devicePixelRatio || 1, 2.5);
                    const pixelBudgetDpr = Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, viewport.width * viewport.height));
                    const dpr = Math.max(1, Math.min(rawDpr, pixelBudgetDpr));

                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.floor(viewport.width * dpr));
                    canvas.height = Math.max(1, Math.floor(viewport.height * dpr));
                    canvas.style.width = `${Math.floor(viewport.width)}px`;
                    canvas.style.height = `${Math.floor(viewport.height)}px`;
                    canvas.className = 'block bg-white shadow-sm rounded-md mx-auto shrink-0';
                    canvas.setAttribute('aria-label', `Resume page ${pageNum} of ${pdfDoc.numPages}`);

                    const ctx = canvas.getContext('2d', { alpha: false });
                    if (ctx) {
                        ctx.fillStyle = '#FFFFFF';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                        const task = page.render({
                            canvasContext: ctx,
                            canvas,
                            viewport,
                        });
                        activeRenderTasks.push(task);
                        await task.promise;
                    }
                    if (cancelled)
                        return;

                    fragment.appendChild(canvas);
                }

                if (!cancelled && host) {
                    host.innerHTML = '';
                    host.appendChild(fragment);
                    setPageCanvasesReady(pdfDoc.numPages);
                    setRendering(false);
                }
            }
            catch (err) {
                if (!cancelled) {
                    setRendering(false);
                    onRenderErrorRef.current?.(err);
                }
            }
        };

        renderPages();

        return () => {
            cancelled = true;
            activeRenderTasks.forEach((t) => {
                try {
                    t.cancel();
                }
                catch { }
            });
            if (loadingTask) {
                try {
                    loadingTask.destroy();
                }
                catch { }
            }
            if (pdfDoc) {
                try {
                    pdfDoc.destroy();
                }
                catch { }
            }
        };
    }, [pdfBytes, containerWidth, zoom]);

    return (
        <div className="relative h-full w-full overflow-auto overscroll-contain px-2 py-3 sm:px-4 sm:py-5">
            {rendering && pageCanvasesReady === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center pointer-events-none">
                    <Loader2 className="w-6 h-6 text-zinc-500 animate-spin" aria-hidden="true" />
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        Rendering resume pages...
                    </p>
                </div>
            )}
            <div
                ref={containerRef}
                className="flex flex-col items-center gap-3 sm:gap-4 min-h-full w-full"
            />
        </div>
    );
};

export const ResumePreviewModal = ({
    isOpen,
    onClose,
    resumeUrl,
    fallbackDataUrl = '',
    fileName = 'Harsh_Resume.pdf',
}) => {
    const [mode, setMode] = useState('idle'); // 'idle' | 'canvas' | 'image' | 'iframe'
    const [pdfBytes, setPdfBytes] = useState(null);
    const [resolvedPreviewUrl, setResolvedPreviewUrl] = useState('');
    const [resolvedDownloadUrl, setResolvedDownloadUrl] = useState('');
    const [downloadIsExternal, setDownloadIsExternal] = useState(false);
    const [pageCount, setPageCount] = useState(0);
    const [zoom, setZoom] = useState(1);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState('');

    const safeFileName = useMemo(() => ensurePdfFilename(fileName), [fileName]);

    useEffect(() => {
        if (!isOpen)
            return;
        let cancelled = false;
        let createdObjectUrl = null;

        const resolveSource = async () => {
            setLoading(true);
            setLoadError('');
            setPdfBytes(null);
            setResolvedPreviewUrl('');
            setResolvedDownloadUrl('');
            setDownloadIsExternal(false);
            setPageCount(0);
            setZoom(1);
            setMode('idle');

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
                // 1. Data URL (e.g. hydrated directly from Firestore)
                if (candidate.startsWith('data:')) {
                    try {
                        const parsed = dataUrlToBytes(candidate);
                        if (!parsed || parsed.bytes.length === 0)
                            continue;
                        if (cancelled)
                            return;

                        const blob = new Blob([parsed.bytes], { type: parsed.mime });
                        const blobUrl = URL.createObjectURL(blob);
                        createdObjectUrl = blobUrl;

                        if (parsed.mime.startsWith('image/')) {
                            setResolvedPreviewUrl(blobUrl);
                            setResolvedDownloadUrl(blobUrl);
                            setMode('image');
                            setLoading(false);
                            return;
                        }

                        setPdfBytes(parsed.bytes);
                        setResolvedPreviewUrl(blobUrl);
                        setResolvedDownloadUrl(blobUrl);
                        setMode('canvas');
                        setLoading(false);
                        return;
                    }
                    catch {
                        continue;
                    }
                }

                // 2. Google Drive link -> use Drive preview iframe directly
                if (isGoogleDriveUrl(candidate)) {
                    if (!cancelled) {
                        setResolvedPreviewUrl(toPreviewUrl(candidate));
                        setResolvedDownloadUrl(candidate);
                        setDownloadIsExternal(true);
                        setMode('iframe');
                        setLoading(false);
                    }
                    return;
                }

                // 3. Other external HTTP(S) link
                if (/^https?:\/\//i.test(candidate) && !candidate.startsWith(window.location.origin)) {
                    if (!cancelled) {
                        setResolvedPreviewUrl(toPreviewUrl(candidate));
                        setResolvedDownloadUrl(candidate);
                        setDownloadIsExternal(true);
                        setMode(isImageUrl(candidate) ? 'image' : 'iframe');
                        setLoading(false);
                    }
                    return;
                }

                // 4. Same-origin server file (/api/resume/download-active or /media-files/...)
                try {
                    const fetchUrl = toPreviewUrl(candidate);
                    const res = await fetch(fetchUrl, { cache: 'no-store' });
                    if (!res.ok)
                        continue;

                    const contentType = (res.headers.get('content-type') || '').toLowerCase();
                    if (contentType.includes('text/html'))
                        continue;

                    const buffer = await res.arrayBuffer();
                    const bytes = new Uint8Array(buffer);
                    if (bytes.length === 0)
                        continue;
                    if (cancelled)
                        return;

                    // Keep direct attachment URL for /api/resume/download-active so strict mobile WebViews download natively
                    const isApiDownload = candidate.startsWith('/api/resume/download-active');
                    const blobType = contentType.includes('image/') ? contentType.split(';')[0] : 'application/pdf';
                    const blob = new Blob([bytes], { type: blobType });
                    const blobUrl = URL.createObjectURL(blob);
                    createdObjectUrl = blobUrl;

                    if (contentType.startsWith('image/') || isImageUrl(candidate)) {
                        setResolvedPreviewUrl(blobUrl);
                        setResolvedDownloadUrl(isApiDownload ? candidate : blobUrl);
                        setMode('image');
                        setLoading(false);
                        return;
                    }

                    if (!isLikelyPdfBytes(bytes) && !contentType.includes('pdf'))
                        continue;

                    setPdfBytes(bytes);
                    setResolvedPreviewUrl(blobUrl);
                    setResolvedDownloadUrl(isApiDownload ? candidate : blobUrl);
                    setMode('canvas');
                    setLoading(false);
                    return;
                }
                catch {
                    // Try next fallback candidate
                }
            }

            if (!cancelled) {
                setLoadError('Your uploaded resume PDF could not be found. Please re-upload it in the Admin dashboard.');
                setLoading(false);
            }
        };

        resolveSource();

        return () => {
            cancelled = true;
            if (createdObjectUrl) {
                const urlToRevoke = createdObjectUrl;
                // Delay revocation slightly so an in-progress mobile download isn't aborted
                window.setTimeout(() => URL.revokeObjectURL(urlToRevoke), 5000);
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
        const target = resolvedDownloadUrl || resolvedPreviewUrl;
        if (!target)
            return;
        triggerDownload(target, safeFileName, downloadIsExternal);
    };

    const handleCanvasError = () => {
        if (resolvedPreviewUrl) {
            setMode('iframe');
        }
        else {
            setLoadError('Could not render preview on this device. Tap Download to open the PDF directly.');
        }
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
                    className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/65 backdrop-blur-sm"
                >
                    <motion.div
                        key="resume-modal-panel"
                        initial={{ opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.98 }}
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-4xl h-[92dvh] sm:h-[88dvh] max-h-[900px] flex flex-col rounded-2xl bg-[#FAFAFA] dark:bg-[#0F1014] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between gap-2 px-3 sm:px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#14151B] shrink-0">
                            <div className="flex items-center gap-2 min-w-0">
                                <FileText className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" aria-hidden="true" />
                                <h2 className="font-display text-sm sm:text-base font-semibold text-[#111113] dark:text-[#F4F4F5] truncate">
                                    {safeFileName}
                                </h2>
                                {mode === 'canvas' && pageCount > 1 && (
                                    <span className="hidden sm:inline text-xs font-mono text-zinc-500 dark:text-zinc-400 shrink-0 tabular-nums">
                                        · {pageCount} pages
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                {mode === 'canvas' && (
                                    <div className="hidden sm:flex items-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#191B22] mr-1">
                                        <button
                                            type="button"
                                            onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.25) * 100) / 100))}
                                            aria-label="Zoom out"
                                            className="inline-flex items-center justify-center w-8 h-8 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-l-lg transition-colors cursor-pointer"
                                        >
                                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                        </button>
                                        <span className="px-2 text-xs font-mono tabular-nums text-zinc-600 dark:text-zinc-300 select-none">
                                            {Math.round(zoom * 100)}%
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setZoom((z) => Math.min(2.25, Math.round((z + 0.25) * 100) / 100))}
                                            aria-label="Zoom in"
                                            className="inline-flex items-center justify-center w-8 h-8 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-r-lg transition-colors cursor-pointer"
                                        >
                                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                        </button>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={handleDownload}
                                    disabled={!resolvedDownloadUrl && !resolvedPreviewUrl}
                                    className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 h-9 rounded-lg bg-[#111113] hover:bg-zinc-800 dark:bg-[#F4F4F5] dark:hover:bg-zinc-200 text-white dark:text-[#0A0A0B] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                                >
                                    <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
                        <div className="flex-1 min-h-0 bg-zinc-200/70 dark:bg-[#0A0A0B]">
                            {loading ? (
                                <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
                                    <Loader2 className="w-6 h-6 text-zinc-500 animate-spin" aria-hidden="true" />
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                        Loading resume preview...
                                    </p>
                                </div>
                            ) : loadError ? (
                                <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
                                    <FileText className="w-8 h-8 text-zinc-400" aria-hidden="true" />
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md">
                                        {loadError}
                                    </p>
                                </div>
                            ) : mode === 'image' ? (
                                <div className="h-full w-full overflow-auto overscroll-contain flex items-center justify-center p-3 sm:p-5">
                                    <img
                                        src={resolvedPreviewUrl}
                                        alt={safeFileName}
                                        className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
                                    />
                                </div>
                            ) : mode === 'canvas' && pdfBytes ? (
                                <PdfCanvasViewer
                                    pdfBytes={pdfBytes}
                                    zoom={zoom}
                                    onPageCount={setPageCount}
                                    onRenderError={handleCanvasError}
                                />
                            ) : mode === 'iframe' && resolvedPreviewUrl ? (
                                <iframe
                                    src={resolvedPreviewUrl}
                                    title={safeFileName}
                                    className="w-full h-full border-0 bg-white"
                                />
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
                                    <FileText className="w-8 h-8 text-zinc-400" aria-hidden="true" />
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md">
                                        No resume file is available to preview yet.
                                    </p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
};
