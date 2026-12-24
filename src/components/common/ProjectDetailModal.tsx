import React, { useEffect, useState } from 'react';
import { X, ExternalLink, Github, Check, Terminal, Calendar, Users, Maximize2, Minimize2, ZoomIn } from 'lucide-react';
import { ProjectItem, SkillItem } from '../../types/portfolio';
import { SkillLogo } from '../../utils/skillLogos';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  skills?: SkillItem[];
  onClose: () => void;
}

const formatUrl = (val?: string | null) => {
  if (!val) return '';
  return /^https?:\/\//i.test(val) ? val : `https://${val}`;
};

const ModalBody: React.FC<{ project: ProjectItem; skills?: SkillItem[]; onClose: () => void }> = ({
  project,
  skills = [],
  onClose,
}) => {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'fit' | 'full'>('fit');

  const logoUrlMap = React.useMemo(() => {
    const map = new Map<string, string>();
    if (skills && Array.isArray(skills)) {
      skills.forEach((sk) => {
        if (sk?.name && sk?.logoUrl) {
          map.set(sk.name.toLowerCase().trim(), sk.logoUrl);
        }
      });
    }
    return map;
  }, [skills]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else {
          onClose();
        }
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, isLightboxOpen]);

  const primaryImg = project.thumbnailUrl?.trim() || project.images?.[0]?.trim() || '';
  const validImages: string[] = [];
  if (primaryImg) {
    validImages.push(primaryImg);
  }
  if (Array.isArray(project.images)) {
    project.images.forEach((img) => {
      const trimmed = img?.trim();
      if (
        trimmed &&
        trimmed !== primaryImg &&
        !validImages.includes(trimmed) &&
        (!project.thumbnailUrl || !trimmed.startsWith('/images/projects/'))
      ) {
        validImages.push(trimmed);
      }
    });
  }

  const currentImgIdx = activeImgIdx < validImages.length ? activeImgIdx : 0;
  const currentImgFailed = imgErrors[currentImgIdx];
  const projectSlug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-[#02040B]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={`Project details for ${project.title}`}
      >
        <div
          className="relative w-full max-w-4xl max-h-[90vh] bg-[#070B18]/95 backdrop-blur-2xl border border-white/15 rounded-2xl flex flex-col overflow-hidden text-white shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Floating Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#0D1426]/90 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center shadow-sm transition-colors"
            aria-label="Close project details"
            autoFocus
          >
            <X className="w-4 h-4" />
          </button>

          {/* Scrollable Body */}
          <div className="overflow-y-auto flex-1">
            {/* Showcase Media Header */}
            <div className="relative bg-[#040711] border-b border-white/10 p-4 sm:p-6">
              {validImages.length > 0 && !currentImgFailed ? (
                <>
                  <div
                    className="cursor-zoom-in rounded-xl overflow-hidden bg-[#02040B] border border-white/10"
                    onClick={() => setIsLightboxOpen(true)}
                    title="Click to view full photo in high resolution"
                  >
                    <img
                      src={validImages[currentImgIdx]}
                      alt={`${project.title} screenshot ${currentImgIdx + 1}`}
                      referrerPolicy="no-referrer"
                      style={
                        viewMode === 'fit'
                          ? {
                              maxWidth: '100%',
                              maxHeight: 'min(52vh, 480px)',
                              width: 'auto',
                              height: 'auto',
                              objectFit: 'contain',
                              display: 'block',
                              margin: '0 auto',
                            }
                          : {
                              width: '100%',
                              maxWidth: '100%',
                              height: 'auto',
                              objectFit: 'contain',
                              display: 'block',
                              margin: '0 auto',
                            }
                      }
                      onError={() => setImgErrors((prev) => ({ ...prev, [currentImgIdx]: true }))}
                    />
                  </div>

                  {/* Preview Toolbar */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/15 hover:border-cyan-300/60 text-xs font-mono text-slate-200 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          setViewMode((prev) => (prev === 'fit' ? 'full' : 'fit'));
                        }}
                      >
                        {viewMode === 'fit' ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
                        <span>{viewMode === 'fit' ? 'Full Width' : 'Fit View'}</span>
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/15 hover:border-cyan-300/60 text-xs font-mono text-slate-200 transition-colors"
                        onClick={() => setIsLightboxOpen(true)}
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>Zoom</span>
                      </button>
                    </div>

                    {validImages.length > 1 && (
                      <div className="flex items-center gap-2 overflow-x-auto" aria-label="Project screenshot thumbnails">
                        {validImages.map((img, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setActiveImgIdx(i)}
                            className={`w-12 h-9 rounded-md overflow-hidden border transition-colors shrink-0 ${
                              i === activeImgIdx ? 'border-cyan-300 ring-2 ring-cyan-400/40' : 'border-white/15 opacity-70 hover:opacity-100'
                            }`}
                            aria-label={`View screenshot ${i + 1}`}
                          >
                            <img src={img} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-6 font-mono text-slate-200">
                  <div className="flex items-center gap-2 text-xs text-slate-400 pb-3 border-b border-white/10">
                    <Terminal className="w-4 h-4 text-cyan-300" />
                    <span>{projectSlug}</span>
                  </div>
                  <div className="pt-4 space-y-1.5 text-xs">
                    <p className="text-slate-300">{project.category}</p>
                    <p className="text-cyan-300 font-medium">
                      {project.technologies?.join(' · ') || 'Software Project'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Deep-Dive Document Body */}
            <div className="p-6 sm:p-8 space-y-7">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-white/10">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-300">
                    <span className="text-cyan-300 font-semibold">{project.category}</span>
                    {project.status && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span>{project.status}</span>
                      </>
                    )}
                    {project.featured && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className="text-indigo-300 font-semibold">Featured</span>
                      </>
                    )}
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    {project.title}
                  </h2>

                  {(project.startDate || project.teamInfo) && (
                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 pt-1">
                      {project.startDate && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>
                            {project.startDate}
                            {project.endDate ? ` – ${project.endDate}` : ''}
                          </span>
                        </span>
                      )}
                      {project.teamInfo && (
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          <span>{project.teamInfo}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {project.demoUrl && (
                    <a
                      href={formatUrl(project.demoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-400 text-slate-950 text-xs font-bold hover:brightness-110 transition-all whitespace-nowrap"
                    >
                      <span>Live App</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={formatUrl(project.githubUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Repository</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Overview */}
              <div className="space-y-2">
                <h3 className="font-display text-sm font-semibold text-cyan-300">
                  System Overview
                </h3>
                <p className="text-[15px] text-slate-300 leading-relaxed">
                  {project.detailedDescription || project.shortDescription}
                </p>
              </div>

              {/* Key Features */}
              {project.features && project.features.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display text-sm font-semibold text-cyan-300">
                    Key Engineering Highlights
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {project.features.map((feat, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-slate-200"
                      >
                        <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
                          <Check className="w-3 h-3" strokeWidth={2.5} />
                        </span>
                        <span className="leading-snug">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Technologies */}
              {project.technologies && project.technologies.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display text-sm font-semibold text-cyan-300">
                    Built With
                  </h3>
                  <div className="flex flex-wrap gap-2" aria-label="Technology stack">
                    {project.technologies.map((tech, idx) => {
                      const customLogo = logoUrlMap.get(tech.toLowerCase().trim());
                      return (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-xs font-medium text-slate-200"
                        >
                          <SkillLogo
                            name={tech}
                            logoUrl={customLogo}
                            className="w-4 h-4 shrink-0"
                          />
                          <span>{tech}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Photo Lightbox */}
      {isLightboxOpen && validImages.length > 0 && !currentImgFailed && (
        <div
          className="fixed inset-0 z-[60] bg-[#02040B]/95 flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setIsLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Full size project photo"
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Close photo preview"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="max-w-6xl w-full flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
            <img
              src={validImages[currentImgIdx]}
              alt={`${project.title} high resolution preview`}
              className="max-h-[82vh] w-auto rounded-lg border border-white/10 object-contain"
            />
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span className="font-semibold text-white">{project.title}</span>
              {validImages.length > 1 && (
                <span>
                  Photo {currentImgIdx + 1} of {validImages.length}
                </span>
              )}
              <a
                href={validImages[currentImgIdx]}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-cyan-300 hover:text-white underline underline-offset-4"
              >
                <span>Open Original</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ project, skills, onClose }) => {
  if (!project) return null;
  const modalKey = `${project.id || project.title}_${project.thumbnailUrl || ''}_${(project.images || []).join(',')}`;
  return <ModalBody key={modalKey} project={project} skills={skills} onClose={onClose} />;
};
