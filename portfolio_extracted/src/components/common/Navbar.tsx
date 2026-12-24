import React, { useState, useEffect, useRef } from 'react';
import { Settings, Menu, X, Download, ExternalLink, ShieldCheck, Lock, ChevronDown, UserCheck } from 'lucide-react';
import { PortfolioSettings, ResumeVersion } from '../../types/portfolio';

interface NavbarProps {
  portfolioName?: string;
  settings?: PortfolioSettings;
  activeResume?: ResumeVersion | null;
  activeResumeUrl?: string;
  hasResume?: boolean;
  onOpenAdmin: () => void;
  isAdminAuthenticated: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  portfolioName = 'Portfolio',
  activeResume,
  activeResumeUrl = '/api/resume/download-active',
  hasResume = false,
  onOpenAdmin,
  isAdminAuthenticated = false,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [gearMenuOpen, setGearMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const gearMenuRef = useRef<HTMLDivElement>(null);

  // Clean full display name
  const displayName = portfolioName?.trim() || 'Portfolio';
  const initial = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Shifted education to top
      const sections = ['home', 'about', 'education', 'experience', 'projects', 'skills', 'certifications', 'contact'];
      const scrollPosition = window.scrollY + 140;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close gear menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (gearMenuRef.current && !gearMenuRef.current.contains(event.target as Node)) {
        setGearMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDownloadResume = () => {
    if (activeResume?.fileUrl) {
      window.open(activeResume.fileUrl, '_blank');
    } else {
      const a = document.createElement('a');
      a.href = activeResumeUrl;
      a.download = activeResume?.fileName || 'Resume.pdf';
      a.click();
    }
  };

  // Education is placed on top
  const navLinks = [
    { id: 'about', label: 'About' },
    { id: 'education', label: 'Education' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'skills', label: 'Skills' },
    { id: 'certifications', label: 'Credentials' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0b0f19]/90 backdrop-blur-md border-b border-slate-800/80 shadow-[0_4px_24px_rgba(0,0,0,0.4)] py-3'
          : 'bg-[#0b0f19]/75 backdrop-blur-sm border-b border-slate-800/50 py-4'
      }`}
    >
      <div className="max-w-[1120px] mx-auto px-6 flex items-center justify-between gap-4">
        
        {/* Brand */}
        <a
          href="#home"
          className="group flex items-center gap-2.5 font-display font-bold text-[17px] sm:text-[18px] tracking-tight text-white shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-mono font-bold flex items-center justify-center text-[13.5px] shadow-sm ring-1 ring-white/20 group-hover:scale-105 transition-transform">
            {initial}
          </div>
          <div className="flex items-center gap-1">
            <span className="text-white font-bold tracking-tight">{displayName}</span>
            <span className="text-blue-400 font-mono text-[13px] font-semibold">.dev</span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-1 lg:gap-1.5">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`text-[13.5px] px-3 py-1.5 rounded-lg transition-all font-medium ${
                  isActive
                    ? 'text-white bg-white/10 shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </a>
            );
          })}

          <div className="w-[1px] h-4 bg-slate-800 mx-2" />

          {/* Resume Button */}
          <button
            onClick={handleDownloadResume}
            className="text-[12.5px] font-mono font-semibold px-3.5 py-1.5 rounded-lg border border-blue-500/80 text-blue-400 hover:bg-blue-600 hover:text-white transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-xs active:scale-95"
            title="Download latest resume"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Resume</span>
          </button>
        </div>

        {/* Right Action: Gear Icon Menu Bar in Top Right */}
        <div className="flex items-center gap-2 relative" ref={gearMenuRef}>
          {/* Top Right Gear Icon Menu Button */}
          <button
            onClick={() => setGearMenuOpen(!gearMenuOpen)}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
              gearMenuOpen
                ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                : 'bg-slate-900/90 border-slate-700/80 text-slate-300 hover:text-white hover:border-slate-500 hover:bg-slate-800'
            }`}
            title="Settings & Admin Menu"
            aria-label="Settings Menu"
          >
            <Settings className={`w-4 h-4 transition-transform duration-300 ${gearMenuOpen ? 'rotate-90 text-white' : ''}`} />
          </button>

          {/* Gear Dropdown Menu */}
          {gearMenuOpen && (
            <div className="absolute right-0 top-11 w-56 bg-[#0f172a] border border-slate-700/90 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-slate-200">
              <div className="px-3 py-1.5 text-[11px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-800">
                Menu &amp; Management
              </div>

              <button
                onClick={() => {
                  setGearMenuOpen(false);
                  onOpenAdmin();
                }}
                className="w-full text-left px-3.5 py-2.5 text-[13px] hover:bg-slate-800/80 flex items-center justify-between transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-md bg-blue-500/15 text-blue-400 flex items-center justify-center">
                    <Settings className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-medium text-slate-200 group-hover:text-white">
                    {isAdminAuthenticated ? 'Admin Dashboard' : 'Admin Login'}
                  </span>
                </div>
                {isAdminAuthenticated ? (
                  <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">Active</span>
                ) : (
                  <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">Portal</span>
                )}
              </button>

              <button
                onClick={() => {
                  setGearMenuOpen(false);
                  handleDownloadResume();
                }}
                className="w-full text-left px-3.5 py-2.5 text-[13px] hover:bg-slate-800/80 flex items-center gap-2.5 transition-colors cursor-pointer border-t border-slate-800/60"
              >
                <div className="w-6 h-6 rounded-md bg-slate-800 text-slate-300 flex items-center justify-center">
                  <Download className="w-3.5 h-3.5" />
                </div>
                <span className="font-medium text-slate-200">Download Resume</span>
              </button>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-300 hover:text-white transition-colors rounded-lg bg-slate-800/60 border border-slate-700/60"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0b0f19] border-b border-slate-800 px-6 py-4 flex flex-col gap-2 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-[14px] py-2 px-3 rounded-lg transition-colors ${
                  isActive
                    ? 'text-white bg-white/10 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleDownloadResume();
              }}
              className="w-full text-center text-[13px] font-mono py-2.5 rounded-lg border border-blue-500 text-blue-400 hover:bg-blue-600 hover:text-white flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download Resume
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
