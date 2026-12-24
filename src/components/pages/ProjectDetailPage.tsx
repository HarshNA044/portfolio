import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Github,
  FolderSearch,
  Maximize2,
  ZoomIn,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectPost, PostBlock, getProjectBySlug } from '../../data/projects';
import { SkeletonImage, ProjectDetailSkeleton } from '../common/Skeleton';
import { CodeBlock } from '../common/CodeBlock';
import { ImageLightbox } from '../common/ImageLightbox';

interface ProjectDetailPageProps {
  allProjects: ProjectPost[];
  isLoading?: boolean;
}

const formatUrl = (val?: string | null) => {
  if (!val) return '';
  return /^https?:\/\//i.test(val) ? val : `https://${val}`;
};

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  allProjects = [],
  isLoading = false,
}) => {
  const { slug = '' } = useParams<{ slug: string }>();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeTocId, setActiveTocId] = useState<string>('overview');

  const project = useMemo(() => getProjectBySlug(slug, allProjects), [slug, allProjects]);

  useEffect(() => {
    setLightboxIndex(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  useEffect(() => {
    if (project?.title) {
      document.title = `${project.title} — Harsh`;
    }
    return () => {
      document.title = 'Harsh — Software Developer Portfolio';
    };
  }, [project?.title]);

  // Build unified list of sections including Screenshots right after Key Features
  const orderedSections = useMemo(() => {
    if (!project) return [];
    const items: { id: string; title: string; kind: 'blocks' | 'screenshots'; blocks?: PostBlock[] }[] = [];
    const screenshots = project.screenshots || [];
    let insertedScreenshots = false;

    project.sections.forEach((sec) => {
      items.push({ id: sec.id, title: sec.title, kind: 'blocks', blocks: sec.blocks });
      if (sec.id === 'key-features' && screenshots.length > 0) {
        items.push({ id: 'screenshots', title: 'Screenshots', kind: 'screenshots' });
        insertedScreenshots = true;
      }
    });

    if (!insertedScreenshots && screenshots.length > 0) {
      items.push({ id: 'screenshots', title: 'Screenshots', kind: 'screenshots' });
    }

    return items;
  }, [project]);

  // Live IntersectionObserver scroll-spy for TOC
  useEffect(() => {
    if (orderedSections.length === 0) return;
    setActiveTocId(orderedSections[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveTocId(visible[0].target.id);
        }
      },
      { rootMargin: '-96px 0px -60% 0px', threshold: 0.05 }
    );

    orderedSections.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [orderedSections]);

  // Non-mutating lightbox image array combining cover, screenshots & inline images
  const lightboxImages = useMemo(() => {
    if (!project) return [];
    const list = [...(project.screenshots || [])];
    const addIfMissing = (src: string, alt: string, caption?: string) => {
      if (src && !list.some((s) => s.src === src)) {
        list.push({ src, alt, caption });
      }
    };
    if (project.coverImage) {
      addIfMissing(project.coverImage, project.coverAlt || `${project.title} cover image`);
    }
    project.sections.forEach((sec) => {
      sec.blocks.forEach((block) => {
        if (block.type === 'image') {
          addIfMissing(block.src, block.alt, block.caption);
        }
      });
    });
    return list;
  }, [project]);

  if (isLoading && !project) {
    return (
      <section className="min-h-[75vh] py-12 bg-[#F8F9FC] dark:bg-[#090A0F]">
        <ProjectDetailSkeleton />
      </section>
    );
  }

  if (!project) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center px-5 sm:px-8 py-20 bg-[#F8F9FC] dark:bg-[#090A0F]">
        <div className="max-w-md w-full text-center space-y-5">
          <FolderSearch
            className="w-10 h-10 text-zinc-400 dark:text-zinc-500 mx-auto stroke-[1.5]"
            aria-hidden="true"
          />
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#101218] dark:text-[#F4F5F8]">
              Project not found
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              This case study link may have changed. Return to the projects archive to explore available write-ups.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Projects</span>
          </Link>
        </div>
      </section>
    );
  }

  const currentIdx = allProjects.findIndex((p) => p.slug === project.slug);
  const prevProject = currentIdx > 0 ? allProjects[currentIdx - 1] : null;
  const nextProject =
    currentIdx >= 0 && currentIdx < allProjects.length - 1
      ? allProjects[currentIdx + 1]
      : null;

  const openImageInLightbox = (src: string) => {
    const idx = lightboxImages.findIndex((s) => s.src === src);
    if (idx >= 0) {
      setLightboxIndex(idx);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveTocId(id);
    }
  };

  const renderBlocks = (blocks: PostBlock[]) =>
    blocks.map((block, idx) => {
      switch (block.type) {
        case 'heading':
          return block.level === 2 ? (
            <h3
              key={idx}
              className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8] pt-4"
            >
              {block.text}
            </h3>
          ) : (
            <h4
              key={idx}
              className="font-display text-lg font-semibold text-[#101218] dark:text-[#F4F5F8] pt-2"
            >
              {block.text}
            </h4>
          );
        case 'paragraph':
          return (
            <p
              key={idx}
              className="text-[16.5px] leading-[1.82] text-zinc-700 dark:text-zinc-300"
            >
              {block.text}
            </p>
          );
        case 'list':
          return block.ordered ? (
            <ol
              key={idx}
              className="list-decimal pl-5 space-y-2.5 text-[16.5px] leading-[1.78] text-zinc-700 dark:text-zinc-300 marker:font-mono marker:text-blue-600 dark:marker:text-blue-400"
            >
              {block.items.map((item, iIdx) => (
                <li key={iIdx}>{item}</li>
              ))}
            </ol>
          ) : (
            <ul
              key={idx}
              className="list-disc pl-5 space-y-2.5 text-[16.5px] leading-[1.78] text-zinc-700 dark:text-zinc-300 marker:text-blue-600 dark:marker:text-blue-400"
            >
              {block.items.map((item, iIdx) => (
                <li key={iIdx}>{item}</li>
              ))}
            </ul>
          );
        case 'image':
          return (
            <figure key={idx} className="my-7 space-y-2.5">
              <button
                type="button"
                onClick={() => openImageInLightbox(block.src)}
                className="group relative block w-full rounded-2xl overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100 dark:bg-[#101219] text-left"
                aria-label={`Enlarge image: ${block.alt}`}
              >
                <SkeletonImage
                  src={block.src}
                  alt={block.alt}
                  className="aspect-[16/9] w-full"
                  imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090A0F]/80 backdrop-blur-sm text-white font-mono text-[11px] opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Enlarge</span>
                </span>
              </button>
              {block.caption && (
                <figcaption className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          );
        case 'code':
          return (
            <CodeBlock
              key={idx}
              code={block.code}
              language={block.language}
              filename={block.filename}
            />
          );
        default:
          return null;
      }
    });

  return (
    <>
      <article className="min-h-screen bg-[#F8F9FC] dark:bg-[#090A0F] text-[#101218] dark:text-[#F4F5F8] pb-24">
        {/* Full-Width Cover Header */}
        <div className="relative w-full h-[420px] sm:h-[480px] lg:h-[520px] overflow-hidden bg-[#090A0F]">
          <motion.div
            initial={{ scale: 1.04 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
            className="absolute inset-0"
          >
            {project.coverImage ? (
              <SkeletonImage
                src={project.coverImage}
                alt={project.coverAlt || `${project.title} cover image`}
                loading="eager"
                className="w-full h-full"
                showUnavailableLabel={false}
              />
            ) : (
              <div className="w-full h-full studio-grid studio-glow bg-[#090A0F]" />
            )}
          </motion.div>

          {/* Dual Measured Dark Gradient Scrims */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/60 to-zinc-950/30 dark:from-[#090A0F] dark:via-[#090A0F]/65 dark:to-[#090A0F]/30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-zinc-950/75 via-zinc-950/30 to-transparent dark:from-[#090A0F]/80 dark:via-[#090A0F]/35 dark:to-transparent"
          />

          {/* Overlaid Header Controls & Bottom Title Block */}
          <div className="relative h-full max-w-[1200px] mx-auto px-5 sm:px-8 py-6 sm:py-8 flex flex-col justify-between text-white">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-4">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white text-[#101218] border border-white/60 shadow-sm dark:bg-[#090A0F]/65 dark:hover:bg-[#090A0F]/85 dark:text-white dark:border-white/15 backdrop-blur-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Projects</span>
              </Link>

              {project.coverImage && (
                <button
                  type="button"
                  onClick={() => openImageInLightbox(project.coverImage)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white text-[#101218] border border-white/60 shadow-sm dark:bg-[#090A0F]/65 dark:hover:bg-[#090A0F]/85 dark:text-white dark:border-white/15 backdrop-blur-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>View cover</span>
                </button>
              )}
            </div>

            {/* Bottom Title Block */}
            <motion.header
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="max-w-3xl space-y-3.5 pb-2"
            >
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs sm:text-[13px] text-blue-300 dark:text-blue-400">
                <span>{project.displayDate}</span>
                <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-500">
                  ·
                </span>
                <span>{project.readingTime}</span>
                {project.role && (
                  <>
                    <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-500">
                      ·
                    </span>
                    <span>{project.role}</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.06] text-balance text-white">
                {project.title}
              </h1>

              <p className="text-base sm:text-lg text-zinc-200 dark:text-zinc-300 leading-relaxed max-w-2xl">
                {project.tagline}
              </p>
            </motion.header>
          </div>
        </div>

        {/* Two-Column Case Study Reading Layout */}
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16">
          {/* Compact Top Card on Mobile */}
          <div className="lg:hidden mb-10 rounded-2xl p-5 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 space-y-4">
            <div className="flex flex-wrap gap-3">
              {project.liveDemoUrl && (
                <a
                  href={formatUrl(project.liveDemoUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 flex-1 min-w-[140px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={formatUrl(project.githubUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 flex-1 min-w-[140px] px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#141722] border border-zinc-200/90 dark:border-zinc-800/90 text-[#101218] dark:text-[#F4F5F8] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Github className="w-4 h-4" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}
            </div>
            {project.technologies.length > 0 && (
              <p className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80 font-mono text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {project.technologies.join(' · ')}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-12 lg:gap-14 items-start">
            {/* Left Reading Column */}
            <div className="max-w-[68ch] w-full">
              {orderedSections.map((sec, sIdx) => (
                <section
                  key={sec.id}
                  id={sec.id}
                  className={`scroll-mt-24 space-y-4 ${sIdx === 0 ? '' : 'mt-14'}`}
                >
                  <h2 className="font-display text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
                    {sec.title}
                  </h2>

                  {sec.kind === 'blocks' && sec.blocks && (
                    <div className="space-y-4">{renderBlocks(sec.blocks)}</div>
                  )}

                  {sec.kind === 'screenshots' && (
                    <div
                      className={`grid gap-5 pt-2 ${
                        project.screenshots.length === 1
                          ? 'grid-cols-1'
                          : 'grid-cols-1 sm:grid-cols-2'
                      }`}
                    >
                      {project.screenshots.map((shot, idx) => (
                        <figure key={`${shot.src}-${idx}`} className="space-y-2.5">
                          <button
                            type="button"
                            onClick={() => openImageInLightbox(shot.src)}
                            className="group relative block w-full rounded-2xl overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100 dark:bg-[#101219] text-left"
                            aria-label={`Enlarge screenshot: ${shot.alt}`}
                          >
                            <SkeletonImage
                              src={shot.src}
                              alt={shot.alt}
                              className="aspect-video w-full"
                              imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                            />
                            <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#090A0F]/80 backdrop-blur-sm text-white font-mono text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">
                              <ZoomIn className="w-3 h-3" aria-hidden="true" />
                              <span>Zoom</span>
                            </span>
                          </button>
                          {shot.caption && (
                            <figcaption className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                              {shot.caption}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                  )}
                </section>
              ))}

              {/* Previous / Next Project Pagination */}
              {(prevProject || nextProject) && (
                <nav
                  aria-label="Previous and next projects"
                  className="mt-16 pt-10 border-t border-zinc-200/90 dark:border-zinc-800/90 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {prevProject ? (
                    <Link
                      to={`/projects/${prevProject.slug}`}
                      className="group rounded-2xl p-5 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 hover:border-blue-500/50 transition-colors space-y-2 text-left"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-500 dark:text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                        <span>Previous project</span>
                      </span>
                      <p className="font-display text-base font-bold text-[#101218] dark:text-[#F4F5F8] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {prevProject.title}
                      </p>
                    </Link>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  {nextProject && (
                    <Link
                      to={`/projects/${nextProject.slug}`}
                      className="group rounded-2xl p-5 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 hover:border-blue-500/50 transition-colors space-y-2 text-left sm:text-right"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-500 dark:text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        <span>Next project</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                      <p className="font-display text-base font-bold text-[#101218] dark:text-[#F4F5F8] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {nextProject.title}
                      </p>
                    </Link>
                  )}
                </nav>
              )}
            </div>

            {/* Right Sticky Side Panel (Desktop) */}
            <aside className="hidden lg:block lg:sticky lg:top-24 space-y-6">
              {/* Card 1: Project Links & Tech Stack */}
              <div className="rounded-2xl p-5 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 space-y-5 shadow-sm shadow-black/[0.02] dark:shadow-black/25">
                <div className="space-y-3">
                  <h2 className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Project Links
                  </h2>

                  <div className="space-y-2.5">
                    {project.liveDemoUrl && (
                      <a
                        href={formatUrl(project.liveDemoUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold shadow-sm shadow-blue-500/20 transition-colors whitespace-nowrap"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={formatUrl(project.githubUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-[#141722] hover:bg-zinc-100 dark:hover:bg-[#1A1E2E] border border-zinc-200/90 dark:border-zinc-800/90 text-[#101218] dark:text-[#F4F5F8] text-sm font-semibold transition-colors whitespace-nowrap"
                      >
                        <Github className="w-4 h-4" aria-hidden="true" />
                        <span>GitHub Repository</span>
                      </a>
                    )}
                  </div>
                </div>

                {project.technologies.length > 0 && (
                  <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-2.5">
                    <h3 className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Tech Stack
                    </h3>
                    <ul className="space-y-1.5 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                      {project.technologies.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Card 2: Interactive On This Page TOC */}
              {orderedSections.length > 0 && (
                <nav
                  aria-label="On this page"
                  className="rounded-2xl p-5 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 space-y-3 shadow-sm shadow-black/[0.02] dark:shadow-black/25"
                >
                  <h2 className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    On This Page
                  </h2>
                  <ul className="space-y-1">
                    {orderedSections.map((sec) => {
                      const isActive = activeTocId === sec.id;
                      return (
                        <li key={sec.id}>
                          <button
                            type="button"
                            onClick={() => scrollToSection(sec.id)}
                            className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                              isActive
                                ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                                : 'text-zinc-600 dark:text-zinc-400 hover:text-[#101218] dark:hover:text-[#F4F5F8] hover:bg-zinc-100/70 dark:hover:bg-zinc-800/40'
                            }`}
                          >
                            {sec.title}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              )}
            </aside>
          </div>
        </div>
      </article>

      <ImageLightbox
        images={lightboxImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </>
  );
};
