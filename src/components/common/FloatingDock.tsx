import React, { useRef, useState, useEffect } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  MotionValue,
} from 'motion/react';
import { Home, Cpu, FlaskConical, Mail } from 'lucide-react';

interface DockItemConfig {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DOCK_ITEMS: DockItemConfig[] = [
  { id: 'home', label: 'Home', href: '#home', icon: Home },
  { id: 'projects', label: 'Projects', href: '#projects', icon: Cpu },
  { id: 'research', label: 'Profile', href: '#research', icon: FlaskConical },
  { id: 'contact', label: 'Contact', href: '#contact', icon: Mail },
];

interface FloatingDockProps {
  isDetailPage?: boolean;
  onNavigateHome: () => void;
  onNavigateSection: (sectionId: string) => void;
}

interface DockIconProps {
  item: DockItemConfig;
  mouseX: MotionValue<number>;
  isActive: boolean;
  enableMagnify: boolean;
  onSelect: (id: string) => void;
}

const DockIcon: React.FC<DockIconProps> = ({
  item,
  mouseX,
  isActive,
  enableMagnify,
  onSelect,
}) => {
  const ref = useRef<HTMLAnchorElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const distance = useTransform(mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const sizeSync = useTransform(distance, [-110, 0, 110], [42, 54, 42]);
  const size = useSpring(sizeSync, { mass: 0.12, stiffness: 260, damping: 18 });
  const iconScale = useTransform(size, [42, 54], [1, 1.16]);

  const Icon = item.icon;

  return (
    <div className="relative flex flex-col items-center">
      {enableMagnify && isHovered && (
        <span className="hidden sm:block absolute -top-9 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 border border-slate-700 dark:border-white/15 text-[11px] font-medium text-white whitespace-nowrap shadow-md pointer-events-none">
          {item.label}
        </span>
      )}

      <motion.a
        ref={ref}
        href={item.href}
        onClick={(e) => {
          e.preventDefault();
          onSelect(item.id);
        }}
        onMouseEnter={() => enableMagnify && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label={item.label}
        aria-current={isActive ? 'page' : undefined}
        style={
          enableMagnify
            ? { width: size, height: size }
            : { width: 42, height: 42 }
        }
        className={`relative flex items-center justify-center rounded-xl border transition-colors duration-150 active:scale-95 ${
          isActive
            ? 'bg-blue-600 dark:bg-cyan-400 border-blue-600 dark:border-cyan-300 text-white dark:text-slate-950 shadow-sm'
            : 'bg-slate-100/90 dark:bg-white/[0.06] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/[0.12]'
        }`}
      >
        <motion.span
          style={enableMagnify ? { scale: iconScale } : undefined}
          className="flex items-center justify-center"
        >
          <Icon className="w-[18px] h-[18px]" />
        </motion.span>
      </motion.a>
    </div>
  );
};

export const FloatingDock: React.FC<FloatingDockProps> = ({
  isDetailPage = false,
  onNavigateHome,
  onNavigateSection,
}) => {
  const mouseX = useMotionValue(Infinity);
  const prefersReduced = useReducedMotion();
  const [activeId, setActiveId] = useState<string>(isDetailPage ? 'projects' : 'home');
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setCanHover(mq.matches);
    const handler = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (isDetailPage) {
      setActiveId('projects');
      return;
    }

    const handleScroll = () => {
      let current = 'home';
      for (const item of DOCK_ITEMS) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.45) {
            current = item.id;
          }
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
        current = 'contact';
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isDetailPage]);

  const handleSelect = (id: string) => {
    setActiveId(id);
    if (id === 'home') {
      onNavigateHome();
    } else {
      onNavigateSection(id);
    }
  };

  const enableMagnify = canHover && !prefersReduced;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-1.5rem)]">
      <nav
        aria-label="Floating portfolio dock"
        onMouseMove={enableMagnify ? (e) => mouseX.set(e.pageX) : undefined}
        onMouseLeave={enableMagnify ? () => mouseX.set(Infinity) : undefined}
        className="flex items-end gap-2 px-2.5 py-2 rounded-2xl bg-white/95 dark:bg-[#0D1322]/95 md:bg-white/90 md:dark:bg-[#0D1322]/90 md:backdrop-blur-md border border-slate-200/90 dark:border-white/15 shadow-lg shadow-slate-900/10 dark:shadow-black/50"
      >
        {DOCK_ITEMS.map((item) => (
          <DockIcon
            key={item.id}
            item={item}
            mouseX={mouseX}
            isActive={activeId === item.id}
            enableMagnify={enableMagnify}
            onSelect={handleSelect}
          />
        ))}
      </nav>
    </div>
  );
};
