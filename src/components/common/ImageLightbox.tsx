import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ProjectScreenshot } from '../../data/projects';

interface ImageLightboxProps {
  images: ProjectScreenshot[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  images,
  activeIndex,
  onClose,
  onChangeIndex,
}) => {
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < images.length;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        onChangeIndex(((activeIndex ?? 0) + 1) % images.length);
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        onChangeIndex(((activeIndex ?? 0) - 1 + images.length) % images.length);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeIndex, images.length, onClose, onChangeIndex]);

  const current = isOpen && activeIndex !== null ? images[activeIndex] : null;
  const hasMultiple = images.length > 1;

  return (
    <AnimatePresence>
      {isOpen && activeIndex !== null && current && (
        <motion.div
          key="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={current.alt || 'Screenshot preview'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#090A0F]/92 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
        >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl flex items-center justify-between gap-4 pb-4 text-zinc-200"
          >
            <span className="font-mono text-xs text-zinc-400 tabular-nums">
              {hasMultiple ? `${activeIndex + 1} / ${images.length}` : 'Screenshot'}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close enlarged screenshot"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-zinc-700 bg-[#101219] hover:bg-zinc-800 text-zinc-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Image Frame */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl flex items-center justify-center"
          >
            {hasMultiple && (
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex - 1 + images.length) % images.length)}
                aria-label="Previous screenshot"
                className="hidden sm:inline-flex absolute -left-14 items-center justify-center w-10 h-10 rounded-xl border border-zinc-700 bg-[#101219]/90 hover:bg-zinc-800 text-zinc-100 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <motion.img
              key={current.src}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              src={current.src}
              alt={current.alt}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] w-auto max-w-full rounded-2xl border border-zinc-800 object-contain bg-[#0D0F16]"
            />

            {hasMultiple && (
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
                aria-label="Next screenshot"
                className="hidden sm:inline-flex absolute -right-14 items-center justify-center w-10 h-10 rounded-xl border border-zinc-700 bg-[#101219]/90 hover:bg-zinc-800 text-zinc-100 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Caption & Mobile Nav */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl pt-4 text-center space-y-3"
          >
            {current.caption && (
              <p className="text-sm text-zinc-300 leading-relaxed">{current.caption}</p>
            )}

            {hasMultiple && (
              <div className="flex sm:hidden items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex - 1 + images.length) % images.length)}
                  className="px-4 py-2 rounded-xl border border-zinc-700 bg-[#101219] text-xs font-medium text-zinc-100"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex + 1) % images.length)}
                  className="px-4 py-2 rounded-xl border border-zinc-700 bg-[#101219] text-xs font-medium text-zinc-100"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
