import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';

/**
 * Reusable scroll-linked word-by-word opacity reveal paragraph.
 * - Words start at 25% opacity and transition to 100% opacity (300ms) in reading order
 *   as the paragraph scrolls from the lower part of the viewport toward the top.
 * - Scrolling back up dims words back to 25% opacity.
 * - Respects prefers-reduced-motion (shows all words at 100% opacity).
 * - Exposes a single continuous paragraph to screen readers.
 */
export const ScrollRevealText = ({
    text = '',
    className = '',
    textClassName = 'font-display font-bold text-[clamp(26px,3.6vw,44px)] leading-[1.35] text-left tracking-tight text-[#111113] dark:text-[#F4F4F5]',
}) => {
    const containerRef = useRef(null);
    const shouldReduceMotion = useReducedMotion();

    const cleanText = useMemo(
        () => String(text || '').replace(/\s+/g, ' ').trim(),
        [text]
    );
    const words = useMemo(
        () => (cleanText ? cleanText.split(' ') : []),
        [cleanText]
    );

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start 0.9', 'end 0.35'],
    });

    const [litCount, setLitCount] = useState(() => (shouldReduceMotion ? words.length : 0));

    const syncFromProgress = (progress) => {
        if (shouldReduceMotion) {
            setLitCount(words.length);
            return;
        }
        const clamped = Math.max(0, Math.min(1, progress));
        const nextCount = Math.round(clamped * words.length);
        setLitCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    useMotionValueEvent(scrollYProgress, 'change', (latest) => {
        syncFromProgress(latest);
    });

    useEffect(() => {
        if (shouldReduceMotion) {
            setLitCount(words.length);
            return;
        }
        syncFromProgress(scrollYProgress.get());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shouldReduceMotion, words.length]);

    if (!cleanText) {
        return null;
    }

    return (
        <p
            ref={containerRef}
            className={`${textClassName} break-words ${className}`}
        >
            {/* Single normal paragraph for screen readers */}
            <span className="sr-only">{cleanText}</span>

            {/* Visual word spans animating only opacity */}
            <span aria-hidden="true">
                {words.map((word, idx) => {
                    const isLit = shouldReduceMotion || idx < litCount;
                    return (
                        <React.Fragment key={`${idx}-${word}`}>
                            <span
                                className={`transition-opacity duration-300 ease-out motion-reduce:opacity-100 ${
                                    isLit ? 'opacity-100' : 'opacity-25'
                                }`}
                            >
                                {word}
                            </span>
                            {idx < words.length - 1 ? ' ' : null}
                        </React.Fragment>
                    );
                })}
            </span>
        </p>
    );
};
