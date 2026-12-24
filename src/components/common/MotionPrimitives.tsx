import React, { useRef, useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';

function useCanHover(): boolean {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setCanHover(mq.matches);
    const handler = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return canHover;
}

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const prefersReduced = useReducedMotion();
  const canHover = useCanHover();

  // On touch devices (mobile/tablet) or reduced motion, render immediately with minimal/zero jank
  if (prefersReduced || !canHover) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.35,
        delay: Math.min(delay, 180) / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export const MagneticWrapper: React.FC<MagneticProps> = ({
  children,
  className = '',
  strength = 0.18,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const canHover = useCanHover();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !canHover || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <div
      ref={ref}
      onMouseMove={canHover && !prefersReduced ? handleMouseMove : undefined}
      onMouseLeave={canHover && !prefersReduced ? handleMouseLeave : undefined}
      className={`inline-block transition-transform duration-150 ease-out active:scale-[0.98] ${className}`}
    >
      {children}
    </div>
  );
};

interface TiltGlassCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Lightweight high-performance surface card.
 * Uses pure compositor-only hover lift instead of expensive continuous 3D tilt/backdrop-blur
 * so mobile, tablet, and desktop scrolling stay completely lag-free.
 */
export const TiltGlassCard: React.FC<TiltGlassCardProps> = ({
  children,
  className = '',
}) => (
  <div
    className={`relative h-full rounded-2xl overflow-hidden surface-card transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/35 dark:hover:border-cyan-400/35 ${className}`}
  >
    {children}
  </div>
);
