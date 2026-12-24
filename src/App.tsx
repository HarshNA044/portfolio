import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { FullPortfolioData } from './types/portfolio';
import { INITIAL_PORTFOLIO_DATA } from './data/initialData';
import { getAllProjectPosts } from './data/projects';
import { api } from './services/api';
import { useTheme } from './hooks/useTheme';
import { Navbar } from './components/common/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { AboutSection } from './components/sections/AboutSection';
import { ProjectsPage } from './components/pages/ProjectsPage';
import { ProjectDetailPage } from './components/pages/ProjectDetailPage';
import { Footer } from './components/common/Footer';
import { AdminAuthModal } from './components/admin/AdminAuthModal';
import { AdminDashboard } from './components/admin/AdminDashboard';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const ScrollToTopOnRouteChange: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

interface PortfolioShellProps {
  portfolioData: FullPortfolioData;
  isLoadingPortfolio: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAdmin: () => void;
}

const PortfolioShell: React.FC<PortfolioShellProps> = ({
  portfolioData,
  isLoadingPortfolio,
  isDark,
  onToggleTheme,
  onOpenAdmin,
}) => {
  const allProjects = useMemo(
    () => getAllProjectPosts(portfolioData.projects),
    [portfolioData.projects]
  );

  const techCount = useMemo(() => {
    const unique = new Set<string>();
    allProjects.forEach((p) => p.technologies.forEach((t) => unique.add(t.toLowerCase())));
    (portfolioData.skills || []).forEach((s) => {
      if (s.name?.trim()) unique.add(s.name.trim().toLowerCase());
    });
    return Math.max(unique.size, 12);
  }, [allProjects, portfolioData.skills]);

  const activeResume = portfolioData.resumes?.find((r) => r.isActive) || null;
  const activeResumeUrl =
    activeResume?.fileUrl ||
    portfolioData.resume?.pdfUrl ||
    '/api/resume/download-active';

  const location = useLocation();
  const isHome = location.pathname === '/';

  const vis = portfolioData.settings?.sectionVisibility;
  const showHero = vis?.hero !== false;
  const showProjects = vis?.projects !== false;
  const showSkills = vis?.skills !== false;
  const showAbout = vis?.about !== false;
  const showGitHub = vis?.githubActivity !== false;
  const showContact = vis?.contact !== false;

  const brandName =
    portfolioData.settings?.portfolioName?.trim() ||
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FC] dark:bg-[#090A0F] text-[#101218] dark:text-[#F4F5F8] transition-colors duration-200">
      <ScrollToTopOnRouteChange />

      <Navbar
        portfolioName={brandName}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: EASE_OUT }}
          >
            <Routes location={location}>
              <Route
                path="/"
                element={
                  <>
                    {showHero && (
                      <HeroSection
                        profile={portfolioData.profile}
                        activeResume={activeResume}
                        activeResumeUrl={activeResumeUrl}
                        techCount={techCount}
                      />
                    )}
                    {showProjects && (
                      <ProjectsSection
                        projects={allProjects}
                        isLoading={isLoadingPortfolio}
                      />
                    )}
                    {showSkills && (
                      <SkillsSection
                        skills={portfolioData.skills}
                        skillCategories={portfolioData.skillCategories}
                        isLoading={isLoadingPortfolio}
                      />
                    )}
                    {showAbout && (
                      <AboutSection
                        profile={portfolioData.profile}
                        experience={portfolioData.experience}
                        education={portfolioData.education}
                        showGitHubActivity={showGitHub}
                      />
                    )}
                  </>
                }
              />
              <Route
                path="/projects"
                element={
                  <ProjectsPage
                    projects={allProjects}
                    isLoading={isLoadingPortfolio}
                  />
                }
              />
              <Route
                path="/projects/:slug"
                element={
                  <ProjectDetailPage
                    allProjects={allProjects}
                    isLoading={isLoadingPortfolio}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        profile={portfolioData.profile}
        onOpenAdmin={onOpenAdmin}
        showContactSection={isHome && showContact}
      />
    </div>
  );
};

export function App() {
  const { isDark, toggleTheme } = useTheme();

  const [portfolioData, setPortfolioData] = useState<FullPortfolioData>(() => {
    return api.getCachedPortfolio() || INITIAL_PORTFOLIO_DATA;
  });
  const [isLoadingPortfolio, setIsLoadingPortfolio] = useState<boolean>(
    () => !api.getCachedPortfolio()
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [isInAdminMode, setIsInAdminMode] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  useEffect(() => {
    async function init() {
      const auth = api.isAdminAuthenticated();
      setIsAdminAuthenticated(auth);

      try {
        const remoteData = await api.getPortfolio();
        if (remoteData && api.hasMeaningfulData(remoteData)) {
          setPortfolioData(remoteData);
        }
      } catch (err) {
        console.error('Error fetching initial portfolio data:', err);
      } finally {
        setIsLoadingPortfolio(false);
      }
    }

    init();
  }, []);

  const handleOpenAdmin = () => {
    if (api.isAdminAuthenticated()) {
      setIsAdminAuthenticated(true);
      setIsInAdminMode(true);
    } else {
      setIsAuthModalOpen(true);
    }
  };

  const handleAdminAuthenticated = () => {
    setIsAdminAuthenticated(true);
    setIsAuthModalOpen(false);
    setIsInAdminMode(true);
  };

  if (isInAdminMode && isAdminAuthenticated) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminDashboard
          initialData={portfolioData}
          onExit={() => setIsInAdminMode(false)}
          onSaveSuccess={(updated) => setPortfolioData(updated)}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <PortfolioShell
          portfolioData={portfolioData}
          isLoadingPortfolio={isLoadingPortfolio}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenAdmin={handleOpenAdmin}
        />

        <AdminAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onAuthenticated={handleAdminAuthenticated}
        />
      </HashRouter>
    </MotionConfig>
  );
}

export default App;
