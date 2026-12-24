import React, { useState, useEffect } from 'react';
import { FullPortfolioData } from './types/portfolio';
import { INITIAL_PORTFOLIO_DATA } from './data/initialData';
import { api } from './services/api';
import { Navbar } from './components/common/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { EducationSection } from './components/sections/EducationSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { CertificationsSection } from './components/sections/CertificationsSection';
import { Footer } from './components/common/Footer';
import { AdminAuthModal } from './components/admin/AdminAuthModal';
import { AdminDashboard } from './components/admin/AdminDashboard';

export function App() {
  const [portfolioData, setPortfolioData] = useState<FullPortfolioData>(() => {
    return api.getCachedPortfolio() || INITIAL_PORTFOLIO_DATA;
  });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [isInAdminMode, setIsInAdminMode] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  useEffect(() => {
    async function init() {
      // Check admin status
      const auth = api.isAdminAuthenticated();
      setIsAdminAuthenticated(auth);

      // Apply initial theme variables if set
      if (portfolioData.theme?.primary) {
        document.documentElement.style.setProperty('--primary', portfolioData.theme.primary);
      }
      if (portfolioData.theme?.accent) {
        document.documentElement.style.setProperty('--accent', portfolioData.theme.accent);
      }

      // Load remote portfolio data if available
      try {
        const remoteData = await api.getPortfolio();
        if (remoteData && api.hasMeaningfulData(remoteData)) {
          setPortfolioData(remoteData);
          if (remoteData.theme?.primary) {
            document.documentElement.style.setProperty('--primary', remoteData.theme.primary);
          }
          if (remoteData.theme?.accent) {
            document.documentElement.style.setProperty('--accent', remoteData.theme.accent);
          }
        }
      } catch (err) {
        console.error('Error fetching initial portfolio data:', err);
      }
    }

    init();
  }, []);

  // Update theme properties when portfolioData changes
  useEffect(() => {
    if (portfolioData.theme?.primary) {
      document.documentElement.style.setProperty('--primary', portfolioData.theme.primary);
    }
    if (portfolioData.theme?.accent) {
      document.documentElement.style.setProperty('--accent', portfolioData.theme.accent);
    }
  }, [portfolioData.theme]);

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

  const handleExitAdmin = () => {
    setIsInAdminMode(false);
  };

  const handleSaveSuccess = (updatedData: FullPortfolioData) => {
    setPortfolioData(updatedData);
  };

  const activeResume = portfolioData.resumes?.find((r) => r.isActive) || null;
  const activeResumeUrl = 
    activeResume?.fileUrl || 
    portfolioData.resume?.pdfUrl || 
    '/api/resume/download-active';

  const hasResume = Boolean(
    (portfolioData.resumes && portfolioData.resumes.length > 0) || 
    portfolioData.resume?.pdfUrl
  );

  // If user is inside Admin Dashboard
  if (isInAdminMode && isAdminAuthenticated) {
    return (
      <AdminDashboard
        initialData={portfolioData}
        onExit={handleExitAdmin}
        onSaveSuccess={handleSaveSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--text-light)] relative">
      
      {/* Top Navbar */}
      <Navbar
        portfolioName={portfolioData.profile?.name || 'Portfolio'}
        settings={portfolioData.settings}
        activeResume={activeResume}
        activeResumeUrl={activeResumeUrl}
        hasResume={hasResume}
        onOpenAdmin={handleOpenAdmin}
        isAdminAuthenticated={isAdminAuthenticated}
      />

      {/* Main Sections matching portfolio.html */}
      <main>
        {/* Hero Section */}
        <HeroSection profile={portfolioData.profile} />

        {/* 02 / About */}
        <AboutSection
          profile={portfolioData.profile}
          stats={portfolioData.stats}
        />

        {/* 03 / Education */}
        {!portfolioData.hideEducation && portfolioData.education && portfolioData.education.length > 0 && (
          <EducationSection education={portfolioData.education} />
        )}

        {/* 03 / Experience */}
        {portfolioData.experience && portfolioData.experience.length > 0 && (
          <ExperienceSection experience={portfolioData.experience} />
        )}

        {/* 04 / Projects */}
        {portfolioData.projects && portfolioData.projects.length > 0 && (
          <ProjectsSection projects={portfolioData.projects} />
        )}

        {/* 05 / Skills */}
        <SkillsSection
          skills={portfolioData.skills}
          skillCategories={portfolioData.skillCategories}
        />

        {/* 06 / Certifications */}
        {!portfolioData.hideCertifications && portfolioData.certifications && portfolioData.certifications.length > 0 && (
          <CertificationsSection certifications={portfolioData.certifications} />
        )}
      </main>

      {/* Footer / Contact */}
      <Footer
        profile={portfolioData.profile}
        onOpenAdmin={handleOpenAdmin}
      />

      {/* Admin Login Modal (matching loginView) */}
      <AdminAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthenticated={handleAdminAuthenticated}
      />

    </div>
  );
}

export default App;
