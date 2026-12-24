import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface NavbarProps {
  portfolioName?: string;
  isDark: boolean;
  onToggleTheme: () => void;
}

const NAV_LINKS = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'projects', label: 'Projects', path: '/projects' },
  { id: 'about', label: 'About', hash: 'about' },
  { id: 'contact', label: 'Contact', hash: 'contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  portfolioName = 'Harsh',
  isDark,
  onToggleTheme,
}) => {
  const [open, setOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>('home');

  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const isProjectsRoute = location.pathname.startsWith('/projects');

  const displayName = portfolioName?.trim() || 'Harsh';

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      if (!isHome) return;

      let current = 'home';
      const aboutEl = document.getElementById('about');
      const contactEl = document.getElementById('contact');
      if (aboutEl && aboutEl.getBoundingClientRect().top <= 160) current = 'about';
      if (contactEl && contactEl.getBoundingClientRect().top <= 260) current = 'contact';
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
        current = 'contact';
      }
      setActiveHash(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  const handleNavClick = (item: (typeof NAV_LINKS)[number]) => {
    setOpen(false);
    if (item.path === '/projects') {
      navigate('/projects');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (item.path === '/') {
      if (!isHome) {
        navigate('/');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveHash('home');
      return;
    }

    if (item.hash) {
      if (!isHome) {
        navigate('/');
        window.setTimeout(() => {
          document.getElementById(item.hash!)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else {
        document.getElementById(item.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setActiveHash(item.hash);
    }
  };

  const isLinkActive = (item: (typeof NAV_LINKS)[number]) => {
    if (item.id === 'projects') return isProjectsRoute;
    if (!isHome) return false;
    return activeHash === item.id;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-[#F8F9FC]/80 dark:bg-[#090A0F]/80 backdrop-blur-xl transition-colors duration-200">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Wordmark */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-display text-lg font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8] hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
          aria-label={`${displayName} home`}
        >
          {displayName}
        </Link>

        {/* Zone 2: Primary Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((item) => {
            const active = isLinkActive(item);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#101218] dark:text-[#F4F5F8]'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-[#101218] dark:hover:text-[#F4F5F8]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-indicator"
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-gradient-to-r from-blue-500 to-violet-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle (+ Mobile Drawer Trigger) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/80 dark:bg-[#101219]/80 text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 transition-colors shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/80 dark:bg-[#101219]/80 text-zinc-700 dark:text-zinc-300 transition-colors shrink-0"
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            key="mobile-nav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-white/95 dark:bg-[#101219]/95 backdrop-blur-xl border-t border-zinc-200/90 dark:border-zinc-800/90 px-5 py-3 space-y-1"
          >
            {NAV_LINKS.map((item) => {
              const active = isLinkActive(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`block w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
