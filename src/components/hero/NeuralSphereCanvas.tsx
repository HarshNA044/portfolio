import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface NeuralPoint {
  x: number;
  y: number;
  z: number;
  ring: number;
}

export const NeuralSphereCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const pointCount = isMobile ? 46 : 68;
    const points: NeuralPoint[] = [];
    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < pointCount; i++) {
      const t = (i + 0.5) / pointCount;
      const inclination = Math.acos(1 - 2 * t);
      const azimuth = (2 * Math.PI * i) / goldenRatio;
      points.push({
        x: Math.sin(inclination) * Math.cos(azimuth),
        y: Math.cos(inclination),
        z: Math.sin(inclination) * Math.sin(azimuth),
        ring: i % 3,
      });
    }

    const edgeThresholdSq = isMobile ? 0.52 : 0.4;
    const edges: [number, number][] = [];
    for (let i = 0; i < pointCount; i++) {
      for (let j = i + 1; j < pointCount; j++) {
        const dx = points[i].x - points[j].x;
        const dy = points[i].y - points[j].y;
        const dz = points[i].z - points[j].z;
        if (dx * dx + dy * dy + dz * dz < edgeThresholdSq) {
          edges.push([i, j]);
        }
      }
    }

    let isDarkMode = document.documentElement.classList.contains('dark');
    const themeObserver = new MutationObserver(() => {
      isDarkMode = document.documentElement.classList.contains('dark');
      if (prefersReduced) drawFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || 320;
      height = rect.height || 300;
      // Lower DPR cap for silky smoothness on mobile/tablet
      dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rotY = 0.5;
    let rotX = 0.25;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let dragVelX = 0;
    let dragVelY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      dragVelY = dx * 0.006;
      dragVelX = dy * 0.006;
      rotY += dragVelY;
      rotX += dragVelX;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    // Pre-allocate projected arrays to avoid GC churn per frame
    const projected = points.map((_, idx) => ({
      sx: 0,
      sy: 0,
      z: 0,
      perspective: 1,
      idx,
      ring: points[idx].ring,
    }));

    let inViewport = true;
    let tabVisible = !document.hidden;
    let animId = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.36;

      // Lightweight outer orbital ellipses
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotY * 0.32);
      ctx.scale(1, 0.42);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.24, 0, Math.PI * 2);
      ctx.strokeStyle = isDarkMode
        ? 'rgba(59, 130, 246, 0.2)'
        : 'rgba(37, 99, 235, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);

      for (let i = 0; i < pointCount; i++) {
        const p = points[i];
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const fov = 2.6;
        const perspective = fov / (fov - z2);
        const out = projected[i];
        out.sx = cx + x1 * radius * perspective;
        out.sy = cy + y2 * radius * perspective;
        out.z = z2;
        out.perspective = perspective;
      }

      // Draw wireframe edges batched into single stroke path for fast mobile rendering
      ctx.beginPath();
      for (let i = 0; i < edges.length; i++) {
        const [aIdx, bIdx] = edges[i];
        const a = projected[aIdx];
        const b = projected[bIdx];
        if ((a.z + b.z) * 0.5 < -0.5) continue;
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
      }
      ctx.strokeStyle = isDarkMode
        ? 'rgba(161, 161, 170, 0.2)'
        : 'rgba(82, 82, 91, 0.16)';
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Draw nodes strictly in electric blue and monochrome zinc
      for (let i = 0; i < pointCount; i++) {
        const n = projected[i];
        const depth = Math.max(0.2, Math.min(1, (n.z + 1.1) / 2.1));
        const r = (1.5 + depth * 2.0) * (n.perspective * 0.85);

        ctx.beginPath();
        ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2);
        if (isDarkMode) {
          ctx.fillStyle =
            n.ring === 0
              ? `rgba(59, 130, 246, ${depth})`
              : `rgba(212, 212, 216, ${depth * 0.7})`;
        } else {
          ctx.fillStyle =
            n.ring === 0
              ? `rgba(37, 99, 235, ${depth})`
              : `rgba(82, 82, 91, ${depth * 0.65})`;
        }
        ctx.fill();
      }
    };

    const tick = () => {
      if (!inViewport || !tabVisible) {
        animId = 0;
        return;
      }
      if (!isDragging && !prefersReduced) {
        rotY += 0.0045 + dragVelY;
        rotX += dragVelX;
        dragVelX *= 0.92;
        dragVelY *= 0.92;
      }
      drawFrame();
      if (!prefersReduced) {
        animId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (prefersReduced) {
        drawFrame();
        return;
      }
      if (!animId && inViewport && tabVisible) {
        animId = window.requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
        if (inViewport) startLoop();
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      themeObserver.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 3D neural wireframe sphere visualization"
      className="w-full h-full cursor-grab active:cursor-grabbing touch-pan-y block"
    />
  );
};
