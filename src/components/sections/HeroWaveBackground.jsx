import React, { useEffect, useRef } from 'react';

const LINE_SPACING = 34;
const SAMPLE_STEP = 12;
const RIPPLE_DURATION_MS = 1800;
const BEND_RADIUS = 130;
const BEND_STRENGTH = 28;
const MAX_DPR = 2;

function hexToRgb(hex, fallback) {
    const clean = String(hex || '').trim().replace('#', '');
    if (clean.length === 3) {
        const r = parseInt(clean[0] + clean[0], 16);
        const g = parseInt(clean[1] + clean[1], 16);
        const b = parseInt(clean[2] + clean[2], 16);
        if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
            return [r, g, b];
        }
    }
    if (clean.length === 6) {
        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);
        if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
            return [r, g, b];
        }
    }
    return fallback;
}

function readThemeColors() {
    const styles = getComputedStyle(document.documentElement);
    const isDark = document.documentElement.classList.contains('dark');
    const lineColor = isDark
        ? 'rgba(244, 244, 245, 0.24)'
        : (styles.getPropertyValue('--line').trim() || '#E4E4E7');
    const primaryHex = styles.getPropertyValue('--primary').trim() || (isDark ? '#3B82F6' : '#2563EB');
    const [r, g, b] = hexToRgb(primaryHex, isDark ? [59, 130, 246] : [37, 99, 235]);

    return {
        lineColor,
        accentLineColor: `rgba(${r}, ${g}, ${b}, ${isDark ? 0.45 : 0.3})`,
        rippleStrokeRgb: `${r}, ${g}, ${b}`,
        isDark,
    };
}

export const HeroWaveBackground = ({ containerRef }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef?.current || canvas?.parentElement;
        if (!canvas || !container)
            return;

        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;

        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        let reducedMotion = reducedMotionQuery.matches;

        let width = 0;
        let height = 0;
        let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
        let themeColors = readThemeColors();

        let rafId = null;
        let isVisible = true;
        let isTabVisible = !document.hidden;
        let startTime = performance.now();

        // Smoothed pointer state for gentle line repulsion
        const pointer = {
            x: 0,
            y: 0,
            targetX: 0,
            targetY: 0,
            strength: 0,
            targetStrength: 0,
        };

        const ripples = [];

        const resize = () => {
            const rect = container.getBoundingClientRect();
            const nextWidth = Math.max(1, Math.round(rect.width));
            const nextHeight = Math.max(1, Math.round(rect.height));
            const nextDpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

            if (nextWidth === width && nextHeight === height && nextDpr === dpr) {
                return;
            }

            width = nextWidth;
            height = nextHeight;
            dpr = nextDpr;

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const drawFrame = (now) => {
            ctx.clearRect(0, 0, width, height);

            const elapsed = reducedMotion ? 0 : (now - startTime) * 0.001;

            // Prune expired ripples
            if (!reducedMotion && ripples.length > 0) {
                for (let i = ripples.length - 1; i >= 0; i--) {
                    if (now - ripples[i].start >= RIPPLE_DURATION_MS) {
                        ripples.splice(i, 1);
                    }
                }
            }

            // Smooth pointer interpolation
            if (!reducedMotion) {
                const lerp = 0.14;
                pointer.x += (pointer.targetX - pointer.x) * lerp;
                pointer.y += (pointer.targetY - pointer.y) * lerp;
                pointer.strength += (pointer.targetStrength - pointer.strength) * 0.1;
            }

            const rowCount = Math.ceil(height / LINE_SPACING) + 2;
            const startOffset = (height - (rowCount - 1) * LINE_SPACING) * 0.5;
            const maxRippleRadius = Math.max(260, Math.min(Math.max(width, height) * 0.42, 420));

            for (let row = 0; row < rowCount; row++) {
                const baseY = startOffset + row * LINE_SPACING;
                const isAccent = (row + 1) % 6 === 0;
                const phase1 = row * 0.45;
                const phase2 = row * 0.28 + 1.4;

                ctx.beginPath();
                ctx.lineWidth = isAccent ? 1.35 : (themeColors.isDark ? 1.1 : 1);
                ctx.strokeStyle = isAccent ? themeColors.accentLineColor : themeColors.lineColor;

                for (let x = 0; x <= width + SAMPLE_STEP; x += SAMPLE_STEP) {
                    const px = Math.min(x, width);

                    // Two slow overlapping sine waves
                    let y =
                        baseY +
                        Math.sin(px * 0.0065 + elapsed * 0.55 + phase1) * 5.2 +
                        Math.sin(px * 0.013 - elapsed * 0.34 + phase2) * 2.4;

                    // Bend lines smoothly away from cursor or finger (strongest within ~100px)
                    if (!reducedMotion && pointer.strength > 0.01) {
                        const dx = px - pointer.x;
                        const dy = y - pointer.y;
                        const distSq = dx * dx + dy * dy;
                        if (distSq < BEND_RADIUS * BEND_RADIUS * 2.2) {
                            const falloff = Math.exp(-distSq / (2 * 64 * 64));
                            // Avoid zero-sign discontinuity directly on the cursor
                            const verticalDir = dy === 0 ? (row % 2 === 0 ? -1 : 1) : dy / Math.sqrt(dy * dy + 225);
                            y += verticalDir * falloff * BEND_STRENGTH * pointer.strength;
                        }
                    }

                    // Circular expanding ripples from taps / clicks (fade over 1.8s)
                    if (!reducedMotion && ripples.length > 0) {
                        for (let rIdx = 0; rIdx < ripples.length; rIdx++) {
                            const ripple = ripples[rIdx];
                            const progress = (now - ripple.start) / RIPPLE_DURATION_MS;
                            if (progress < 0 || progress >= 1)
                                continue;

                            const radius = progress * maxRippleRadius;
                            const dist = Math.hypot(px - ripple.x, y - ripple.y);
                            const bandDiff = dist - radius;
                            if (Math.abs(bandDiff) < 75) {
                                const easeFade = (1 - progress) * (1 - progress);
                                const band = Math.exp(-(bandDiff * bandDiff) / (2 * 26 * 26));
                                const wave = Math.sin(bandDiff * 0.14);
                                y += wave * band * easeFade * 16;
                            }
                        }
                    }

                    if (x === 0) {
                        ctx.moveTo(px, y);
                    }
                    else {
                        ctx.lineTo(px, y);
                    }
                }

                ctx.stroke();
            }

            // Subtle circular ripple rings for crisp visual feedback
            if (!reducedMotion && ripples.length > 0) {
                for (let rIdx = 0; rIdx < ripples.length; rIdx++) {
                    const ripple = ripples[rIdx];
                    const progress = (now - ripple.start) / RIPPLE_DURATION_MS;
                    if (progress < 0 || progress >= 1)
                        continue;

                    const easedProgress = 1 - Math.pow(1 - progress, 2.2);
                    const radius = easedProgress * maxRippleRadius;
                    const alpha = (1 - progress) * (1 - progress) * 0.28;

                    ctx.beginPath();
                    ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
                    ctx.lineWidth = 1.25;
                    ctx.strokeStyle = `rgba(${themeColors.rippleStrokeRgb}, ${alpha.toFixed(4)})`;
                    ctx.stroke();
                }
            }
        };

        const shouldAnimate = () => !reducedMotion && isVisible && isTabVisible;

        const stopLoop = () => {
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        };

        const tick = (now) => {
            drawFrame(now);
            if (shouldAnimate()) {
                rafId = requestAnimationFrame(tick);
            }
            else {
                rafId = null;
            }
        };

        const startLoop = () => {
            if (!shouldAnimate() || rafId !== null)
                return;
            rafId = requestAnimationFrame(tick);
        };

        const renderStatic = () => {
            stopLoop();
            drawFrame(performance.now());
        };

        const syncPlayback = () => {
            if (shouldAnimate()) {
                startLoop();
            }
            else {
                stopLoop();
                if (reducedMotion) {
                    drawFrame(performance.now());
                }
            }
        };

        const toLocalCoords = (clientX, clientY) => {
            const rect = container.getBoundingClientRect();
            return {
                x: clientX - rect.left,
                y: clientY - rect.top,
            };
        };

        const onPointerMove = (e) => {
            if (reducedMotion)
                return;
            const { x, y } = toLocalCoords(e.clientX, e.clientY);
            if (pointer.strength < 0.02) {
                pointer.x = x;
                pointer.y = y;
            }
            pointer.targetX = x;
            pointer.targetY = y;
            pointer.targetStrength = 1;
        };

        const onPointerLeave = () => {
            pointer.targetStrength = 0;
        };

        const onPointerDown = (e) => {
            if (reducedMotion)
                return;
            if (e.pointerType === 'mouse' && e.button !== 0)
                return;
            const { x, y } = toLocalCoords(e.clientX, e.clientY);
            pointer.targetX = x;
            pointer.targetY = y;
            pointer.targetStrength = e.pointerType === 'touch' ? 0.9 : 1;

            ripples.push({ x, y, start: performance.now() });
            if (ripples.length > 5) {
                ripples.shift();
            }
            startLoop();
        };

        const onPointerUp = (e) => {
            if (e.pointerType === 'touch') {
                pointer.targetStrength = 0;
            }
        };

        const onVisibilityChange = () => {
            isTabVisible = !document.hidden;
            syncPlayback();
        };

        const onReducedMotionChange = (e) => {
            reducedMotion = e.matches;
            if (reducedMotion) {
                ripples.length = 0;
                pointer.strength = 0;
                pointer.targetStrength = 0;
                renderStatic();
            }
            else {
                startTime = performance.now();
                syncPlayback();
            }
        };

        const onWindowResize = () => {
            resize();
            if (reducedMotion || !isVisible) {
                drawFrame(performance.now());
            }
        };

        // Initial sizing & draw
        resize();
        drawFrame(performance.now());

        // Observe container size changes
        const resizeObserver = new ResizeObserver(() => {
            resize();
            if (reducedMotion || rafId === null) {
                drawFrame(performance.now());
            }
        });
        resizeObserver.observe(container);

        // Observe theme class changes on <html>
        const themeObserver = new MutationObserver(() => {
            themeColors = readThemeColors();
            if (reducedMotion || rafId === null) {
                drawFrame(performance.now());
            }
        });
        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        });

        // Pause rAF loop when hero leaves the viewport
        const intersectionObserver = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                isVisible = Boolean(entry?.isIntersecting);
                syncPlayback();
            },
            { threshold: 0 }
        );
        intersectionObserver.observe(container);

        container.addEventListener('pointermove', onPointerMove, { passive: true });
        container.addEventListener('pointerleave', onPointerLeave, { passive: true });
        container.addEventListener('pointerdown', onPointerDown, { passive: true });
        container.addEventListener('pointerup', onPointerUp, { passive: true });
        container.addEventListener('pointercancel', onPointerUp, { passive: true });
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('resize', onWindowResize, { passive: true });
        reducedMotionQuery.addEventListener('change', onReducedMotionChange);

        syncPlayback();

        return () => {
            stopLoop();
            resizeObserver.disconnect();
            themeObserver.disconnect();
            intersectionObserver.disconnect();
            container.removeEventListener('pointermove', onPointerMove);
            container.removeEventListener('pointerleave', onPointerLeave);
            container.removeEventListener('pointerdown', onPointerDown);
            container.removeEventListener('pointerup', onPointerUp);
            container.removeEventListener('pointercancel', onPointerUp);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('resize', onWindowResize);
            reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
        };
    }, [containerRef]);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
                WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 18%, #000 82%, transparent 100%)',
                maskImage: 'linear-gradient(to bottom, transparent 0%, #000 18%, #000 82%, transparent 100%)',
            }}
        >
            <canvas ref={canvasRef} className="block w-full h-full" />
        </div>
    );
};
