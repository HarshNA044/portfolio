import React, { useState, useEffect, useMemo, useRef } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { auth } from './firebase';
import { checkAdminStatus } from './services/firebaseStore';
import { INITIAL_PORTFOLIO_DATA } from './data/initialData';
import { getAllProjectPosts } from './data/projects';
import { api } from './services/api';
import { useTheme } from './hooks/useTheme';
import { resolveHomeSectionOrder } from './utils/sectionOrder';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Navbar } from './components/common/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { AchievementsSection } from './components/sections/AchievementsSection';
import { CertificationsSection } from './components/sections/CertificationsSection';
import { AboutSection } from './components/sections/AboutSection';
import { GitHubActivityDashboard } from './components/sections/GitHubActivityDashboard';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { ProjectsPage } from './components/pages/ProjectsPage';
import { ProjectDetailPage } from './components/pages/ProjectDetailPage';
import { Footer } from './components/common/Footer';
import { AdminAuthModal } from './components/admin/AdminAuthModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
const EASE_OUT = [0.16, 1, 0.3, 1];
const ScrollToTopOnRouteChange = () => {
    const { pathname, state } = useLocation();
    const navigate = useNavigate();
    const skipNextScrollTopRef = useRef(false);
    useEffect(() => {
        const targetId = state?.scrollTo;
        if (!targetId) {
            if (skipNextScrollTopRef.current) {
                skipNextScrollTopRef.current = false;
                return undefined;
            }
            window.scrollTo({ top: 0, behavior: 'auto' });
            return undefined;
        }
        let cancelled = false;
        let rafId = 0;
        const startTime = performance.now();
        const tryScroll = () => {
            if (cancelled)
                return;
            const el = document.getElementById(targetId);
            if (el) {
                // Allow one extra frame after AnimatePresence mounts the section
                rafId = window.requestAnimationFrame(() => {
                    if (cancelled)
                        return;
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    skipNextScrollTopRef.current = true;
                    navigate(pathname, { replace: true, state: null });
                });
                return;
            }
            if (performance.now() - startTime < 2000) {
                rafId = window.requestAnimationFrame(tryScroll);
            }
        };
        rafId = window.requestAnimationFrame(tryScroll);
        return () => {
            cancelled = true;
            if (rafId)
                window.cancelAnimationFrame(rafId);
        };
    }, [pathname, state, navigate]);
    return null;
};
const PortfolioShell = ({ portfolioData, isLoadingPortfolio, isDark, onToggleTheme, onOpenAdmin, }) => {
    const allProjects = useMemo(() => getAllProjectPosts(portfolioData.projects), [portfolioData.projects]);
    const techCount = useMemo(() => {
        const unique = new Set();
        allProjects.forEach((p) => p.technologies.forEach((t) => unique.add(t.toLowerCase())));
        (portfolioData.skills || []).forEach((s) => {
            if (s.name?.trim())
                unique.add(s.name.trim().toLowerCase());
        });
        return Math.max(unique.size, 12);
    }, [allProjects, portfolioData.skills]);
    const activeResume =
        portfolioData.resumes?.find((r) => r.isActive) ||
        portfolioData.resumes?.[0] ||
        null;
    const activeResumeUrl = activeResume?.fileUrl ||
        portfolioData.resume?.pdfUrl ||
        '/api/resume/download-active';
    const location = useLocation();
    const isHome = location.pathname === '/';
    const vis = portfolioData.settings?.sectionVisibility;
    const showHero = vis?.hero !== false;
    const showProjects = vis?.projects !== false;
    const showSkills = vis?.skills !== false;
    const showAchievements = vis?.achievements !== false;
    const showCertifications = vis?.certifications !== false;
    const showAbout = vis?.about !== false;
    const showExperience = vis?.experience !== false;
    const showGitHub = vis?.githubActivity !== false;
    const showContact = vis?.contact !== false;
    const brandName = portfolioData.settings?.portfolioName?.trim() ||
        portfolioData.profile?.name?.trim() ||
        'Harsh';
    useEffect(() => {
        if (portfolioData.settings?.seoTitle?.trim()) {
            document.title = portfolioData.settings.seoTitle.trim();
        }
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc && portfolioData.settings?.seoDescription?.trim()) {
            metaDesc.setAttribute('content', portfolioData.settings.seoDescription.trim());
        }
    }, [portfolioData.settings?.seoTitle, portfolioData.settings?.seoDescription]);
    const homeSectionOrder = useMemo(() => resolveHomeSectionOrder(portfolioData.settings), [portfolioData.settings]);
    const renderHomeSection = (key) => {
        switch (key) {
            case 'hero':
                return showHero ? (<HeroSection key="hero" profile={portfolioData.profile} activeResume={activeResume} activeResumeUrl={activeResumeUrl} techCount={techCount}/>) : null;
            case 'projects':
                return showProjects ? (<ProjectsSection key="projects" projects={allProjects} isLoading={isLoadingPortfolio}/>) : null;
            case 'skills':
                return showSkills ? (<SkillsSection key="skills" skills={portfolioData.skills} skillCategories={portfolioData.skillCategories} skillGroups={portfolioData.settings?.skillGroups} isLoading={isLoadingPortfolio}/>) : null;
            case 'achievements':
                return showAchievements ? (<AchievementsSection key="achievements" achievements={portfolioData.achievements} isLoading={isLoadingPortfolio}/>) : null;
            case 'certifications':
                return showCertifications ? (<CertificationsSection key="certifications" certifications={portfolioData.certifications} isLoading={isLoadingPortfolio}/>) : null;
            case 'about':
                return showAbout ? (<AboutSection key="about" profile={portfolioData.profile} education={portfolioData.education}/>) : null;
            case 'githubActivity':
                return showGitHub ? (<section key="githubActivity" id="github-activity" className="py-10 sm:py-14 bg-[#FAFAFA] dark:bg-[#0A0A0B]">
                    <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
                      <GitHubActivityDashboard profile={portfolioData.profile}/>
                    </div>
                  </section>) : null;
            case 'experience':
                return showExperience ? (<ExperienceSection key="experience" experience={portfolioData.experience}/>) : null;
            default:
                return null;
        }
    };
    return (<div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#0A0A0B] text-[#111113] dark:text-[#F4F4F5] transition-colors duration-200">
      <ScrollToTopOnRouteChange />

      <Navbar portfolioName={brandName} isDark={isDark} onToggleTheme={onToggleTheme}/>

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
            <Routes location={location}>
              <Route path="/" element={<>{homeSectionOrder.map((key) => renderHomeSection(key))}</>}/>
              <Route path="/projects" element={<ProjectsPage projects={allProjects} isLoading={isLoadingPortfolio}/>}/>
              <Route path="/projects/:slug" element={<ProjectDetailPage allProjects={allProjects} isLoading={isLoadingPortfolio}/>}/>
              <Route path="*" element={<Navigate to="/" replace/>}/>
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer profile={portfolioData.profile} onOpenAdmin={onOpenAdmin} showContactSection={isHome && showContact}/>
    </div>);
};
export function App() {
    const { isDark, toggleTheme } = useTheme();
    const [portfolioData, setPortfolioData] = useState(() => {
        return api.getCachedPortfolio() || INITIAL_PORTFOLIO_DATA;
    });
    const [isLoadingPortfolio, setIsLoadingPortfolio] = useState(true);
    const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
    const [isInAdminMode, setIsInAdminMode] = useState(false);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    useEffect(() => {
        if (!auth) {
            setIsAdminAuthenticated(false);
            return undefined;
        }
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                setIsAdminAuthenticated(false);
                return;
            }
            const allowed = await checkAdminStatus(user);
            setIsAdminAuthenticated(allowed);
        });
        return unsubscribe;
    }, []);
    useEffect(() => {
        async function init() {
            try {
                const remoteData = await api.getPortfolio();
                if (remoteData) {
                    setPortfolioData(remoteData);
                }
            }
            catch (err) {
                console.error('Error fetching initial portfolio data:', err);
            }
            finally {
                setIsLoadingPortfolio(false);
            }
        }
        init();
    }, []);
    const handleOpenAdmin = () => {
        if (isAdminAuthenticated) {
            setIsInAdminMode(true);
        }
        else {
            setIsAuthModalOpen(true);
        }
    };
    const handleAdminAuthenticated = () => {
        setIsAdminAuthenticated(true);
        setIsAuthModalOpen(false);
        setIsInAdminMode(true);
    };
    if (isInAdminMode && isAdminAuthenticated) {
        return (<ErrorBoundary>
        <MotionConfig reducedMotion="user">
          <AdminDashboard initialData={portfolioData} onExit={() => setIsInAdminMode(false)} onSaveSuccess={(updated) => setPortfolioData(updated)} isDark={isDark} onToggleTheme={toggleTheme}/>
        </MotionConfig>
      </ErrorBoundary>);
    }
    return (<ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <HashRouter>
          <PortfolioShell portfolioData={portfolioData} isLoadingPortfolio={isLoadingPortfolio} isDark={isDark} onToggleTheme={toggleTheme} onOpenAdmin={handleOpenAdmin}/>

          <AdminAuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onAuthenticated={handleAdminAuthenticated} portfolioName={portfolioData.settings?.portfolioName?.trim() || portfolioData.profile?.name?.trim() || 'Harsh'} isDark={isDark} onToggleTheme={toggleTheme}/>
        </HashRouter>
      </MotionConfig>
    </ErrorBoundary>);
}
export default App;
