import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    FolderSearch,
    Github,
    ZoomIn,
} from 'lucide-react';
import { motion } from 'motion/react';
import { getProjectBySlug } from '../../data/projects';
import { SkeletonImage, ProjectDetailSkeleton } from '../common/Skeleton';
import { CodeBlock } from '../common/CodeBlock';
import { ImageLightbox } from '../common/ImageLightbox';
import { ReadmeContent } from '../common/ReadmeContent';
import {
    extractReadmeContentImages,
    extractReadmeHeadings,
    fetchRepoReadme,
    parseGitHubRepoUrl,
    stripDuplicateLeadingH1,
} from '../../utils/readme';
import { normalizeExternalUrl, resolveProjectDisplayDate } from '../../utils/formatDate';

const formatUrl = normalizeExternalUrl;
const EASE_OUT = [0.16, 1, 0.3, 1];

export const ProjectDetailPage = ({ allProjects = [], isLoading = false }) => {
    const { slug = '' } = useParams();
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const [activeTocId, setActiveTocId] = useState('');
    const [readmeState, setReadmeState] = useState({ content: '', meta: null, loading: false });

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

    // Fetch live README.md from the project's GitHub repository so post content matches it directly
    useEffect(() => {
        if (!project) {
            setReadmeState({ content: '', meta: null, loading: false });
            return undefined;
        }
        const savedReadme = String(project.readme || '').trim();
        const savedMeta = parseGitHubRepoUrl(project.githubUrl);
        if (!project.githubUrl || !savedMeta) {
            setReadmeState({
                content: savedReadme ? stripDuplicateLeadingH1(savedReadme, project.title) : '',
                meta: savedMeta,
                loading: false,
            });
            return undefined;
        }
        let cancelled = false;
        setReadmeState({
            content: savedReadme ? stripDuplicateLeadingH1(savedReadme, project.title) : '',
            meta: savedMeta,
            loading: !savedReadme,
        });
        fetchRepoReadme(project.githubUrl).then((res) => {
            if (cancelled)
                return;
            if (res?.content) {
                setReadmeState({
                    content: stripDuplicateLeadingH1(res.content, project.title),
                    meta: { owner: res.owner, repo: res.repo, branch: res.branch },
                    loading: false,
                });
            }
            else {
                setReadmeState((prev) => ({
                    ...prev,
                    loading: false,
                }));
            }
        });
        return () => {
            cancelled = true;
        };
    }, [project?.slug, project?.githubUrl, project?.readme, project?.title]);

    const hasReadme = Boolean(readmeState.content && readmeState.content.trim());

    // Filter out the cover image from the Screenshots gallery so it never appears twice
    const displayScreenshots = useMemo(() => {
        if (!project)
            return [];
        const coverSrc = String(project.coverImage || '').trim();
        return (project.screenshots || []).filter((shot) => {
            const src = String(shot?.src || '').trim();
            return src && (!coverSrc || src !== coverSrc);
        });
    }, [project]);

    // Build unified list of fallback sections including non-cover Screenshots right after Key Features
    const orderedSections = useMemo(() => {
        if (!project)
            return [];
        const items = [];
        let insertedScreenshots = false;
        (project.sections || []).forEach((sec) => {
            items.push({ id: sec.id, title: sec.title, kind: 'blocks', blocks: sec.blocks || [] });
            if (sec.id === 'key-features' && displayScreenshots.length > 0) {
                items.push({ id: 'screenshots', title: 'Screenshots', kind: 'screenshots' });
                insertedScreenshots = true;
            }
        });
        if (!insertedScreenshots && displayScreenshots.length > 0) {
            items.push({ id: 'screenshots', title: 'Screenshots', kind: 'screenshots' });
        }
        return items;
    }, [project, displayScreenshots]);

    const readmeHeadings = useMemo(
        () => (hasReadme ? extractReadmeHeadings(readmeState.content) : []),
        [hasReadme, readmeState.content]
    );

    const tocSections = useMemo(() => {
        if (hasReadme) {
            return readmeHeadings;
        }
        return orderedSections.filter((sec) => sec.kind !== 'screenshots');
    }, [hasReadme, readmeHeadings, orderedSections]);

    // Live IntersectionObserver scroll-spy for TOC
    useEffect(() => {
        if (tocSections.length === 0)
            return;
        setActiveTocId(tocSections[0].id);
        const observer = new IntersectionObserver((entries) => {
            const visible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
            if (visible.length > 0) {
                setActiveTocId(visible[0].target.id);
            }
        }, { rootMargin: '-96px 0px -60% 0px', threshold: 0.05 });

        tocSections.forEach((sec) => {
            const el = document.getElementById(sec.id);
            if (el)
                observer.observe(el);
        });
        return () => observer.disconnect();
    }, [tocSections]);

    // Non-mutating lightbox array (cover image + README images + unique screenshots + inline images)
    const lightboxImages = useMemo(() => {
        if (!project)
            return [];
        const list = [];
        const addIfMissing = (src, alt, caption, label) => {
            if (src && !list.some((s) => s.src === src)) {
                list.push({ src, alt, caption, label });
            }
        };
        if (project.coverImage) {
            addIfMissing(project.coverImage, project.coverAlt || `${project.title} cover image`, undefined, 'Cover Image');
        }
        if (hasReadme) {
            extractReadmeContentImages(readmeState.content, readmeState.meta).forEach((img) => {
                addIfMissing(img.src, img.alt);
            });
        }
        displayScreenshots.forEach((shot) => {
            addIfMissing(shot.src, shot.alt, shot.caption);
        });
        if (!hasReadme) {
            (project.sections || []).forEach((sec) => {
                (sec.blocks || []).forEach((block) => {
                    if (block.type === 'image') {
                        addIfMissing(block.src, block.alt, block.caption);
                    }
                });
            });
        }
        return list;
    }, [project, hasReadme, readmeState.content, readmeState.meta, displayScreenshots]);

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
                <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 p-8 sm:p-10 text-center space-y-5">
                    <FolderSearch className="w-10 h-10 text-zinc-400 dark:text-zinc-500 mx-auto stroke-[1.5]" aria-hidden="true" />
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
    const nextProject = currentIdx >= 0 && currentIdx < allProjects.length - 1
        ? allProjects[currentIdx + 1]
        : null;

    const displayDate = resolveProjectDisplayDate(project);
    const metaItems = [displayDate, project.role].filter(Boolean);
    const hasLeftPanel = tocSections.length > 0;
    const hasRightPanel = Boolean(project.liveDemoUrl || project.githubUrl || project.technologies?.length > 0);
    const desktopGridClass = hasLeftPanel && hasRightPanel
        ? 'lg:grid-cols-[185px_minmax(0,1fr)_210px] xl:grid-cols-[200px_minmax(0,1fr)_225px]'
        : hasLeftPanel
            ? 'lg:grid-cols-[185px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)]'
            : hasRightPanel
                ? 'lg:grid-cols-[minmax(0,1fr)_210px] xl:grid-cols-[minmax(0,1fr)_225px]'
                : 'max-w-4xl mx-auto';

    const openImageInLightbox = useCallback((src) => {
        const idx = lightboxImages.findIndex((s) => s.src === src);
        if (idx >= 0) {
            setLightboxIndex(idx);
        }
    }, [lightboxImages]);

    const scrollToSection = (id) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            setActiveTocId(id);
        }
    };

    const renderBlocks = (blocks) => blocks.map((block, idx) => {
        switch (block.type) {
            case 'heading':
                return block.level === 2 ? (
                    <h3
                        key={idx}
                        className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8] pt-3"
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
                        className="text-[15.5px] sm:text-[16px] leading-[1.8] text-zinc-700 dark:text-zinc-300"
                    >
                        {block.text}
                    </p>
                );
            case 'list':
                return block.ordered ? (
                    <ol
                        key={idx}
                        className="list-decimal pl-5 space-y-2 text-[15.5px] sm:text-[16px] leading-[1.75] text-zinc-700 dark:text-zinc-300 marker:font-mono marker:text-zinc-500 dark:marker:text-zinc-400"
                    >
                        {(block.items || []).filter(Boolean).map((item, iIdx) => (
                            <li key={iIdx}>{item}</li>
                        ))}
                    </ol>
                ) : (
                    <ul
                        key={idx}
                        className="list-disc pl-5 space-y-2 text-[15.5px] sm:text-[16px] leading-[1.75] text-zinc-700 dark:text-zinc-300 marker:text-zinc-400 dark:marker:text-zinc-500"
                    >
                        {(block.items || []).filter(Boolean).map((item, iIdx) => (
                            <li key={iIdx}>{item}</li>
                        ))}
                    </ul>
                );
            case 'image':
                return (
                    <figure key={idx} className="my-6 space-y-2.5">
                        <button
                            type="button"
                            onClick={() => openImageInLightbox(block.src)}
                            className="group relative block w-full rounded-2xl overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100 dark:bg-[#141722] text-left cursor-pointer"
                            aria-label={`Enlarge image: ${block.alt || project.title}`}
                        >
                            <SkeletonImage
                                src={block.src}
                                alt={block.alt || project.title}
                                className="aspect-[16/9] w-full"
                                imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                            />
                            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-950/75 backdrop-blur-sm text-white font-mono text-[11px] opacity-0 group-hover:opacity-100 transition-opacity">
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
            <article className="relative min-h-screen overflow-x-clip bg-[#F8F9FC] dark:bg-[#090A0F] text-[#101218] dark:text-[#F4F5F8] pb-20 sm:pb-24">
                {/* Ambient top glow */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[420px] studio-glow opacity-80" />

                {/* Full-Width Hero Cover Banner (Zero Top Padding) with Overlaid Title, Date & Role */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, ease: EASE_OUT }}
                    className="relative w-full aspect-[16/10] sm:aspect-[21/9] lg:aspect-[3/1] min-h-[210px] sm:min-h-[240px] max-h-[340px] overflow-hidden border-b border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-950"
                >
                    {/* Background Image or Dark Studio Fallback */}
                    {project.coverImage ? (
                        <button
                            type="button"
                            onClick={() => openImageInLightbox(project.coverImage)}
                            aria-label={`View full cover image for ${project.title}`}
                            className="group absolute inset-0 w-full h-full cursor-pointer text-left"
                        >
                            <SkeletonImage
                                src={project.coverImage}
                                alt={project.coverAlt || `${project.title} cover image`}
                                loading="eager"
                                className="w-full h-full"
                                imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                                showUnavailableLabel={false}
                            />
                        </button>
                    ) : (
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#131620] to-[#1E1B4B]"
                        >
                            <div className="absolute inset-0 studio-grid opacity-35" />
                        </div>
                    )}

                    {/* Readability Scrim */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/40 to-zinc-950/25"
                    />

                    {/* Top Navigation Controls inside Hero */}
                    <div className="pointer-events-none absolute top-4 inset-x-0 sm:top-5 z-10">
                        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-3">
                            <Link
                                to="/projects"
                                className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/90 hover:bg-white text-[#101218] border border-zinc-200/90 dark:bg-zinc-950/80 dark:hover:bg-zinc-900 dark:text-white dark:border-white/15 backdrop-blur-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
                            >
                                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                                <span>Back to Projects</span>
                            </Link>

                            {project.coverImage && (
                                <button
                                    type="button"
                                    onClick={() => openImageInLightbox(project.coverImage)}
                                    className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/90 hover:bg-white text-[#101218] border border-zinc-200/90 dark:bg-zinc-950/80 dark:hover:bg-zinc-900 dark:text-white dark:border-white/15 backdrop-blur-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                                >
                                    <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span className="hidden sm:inline">View cover</span>
                                    <span className="sm:hidden">Cover</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Bottom Overlaid Title, Date & Role (Description kept out of cover) */}
                    <div className="pointer-events-none absolute bottom-0 inset-x-0 pb-5 sm:pb-7 lg:pb-8 pt-8 z-10">
                        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-1.5 sm:space-y-2">
                            {metaItems.length > 0 && (
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs sm:text-[13px] text-zinc-200/90 tabular-nums">
                                    {metaItems.map((meta, idx) => (
                                        <React.Fragment key={`${meta}-${idx}`}>
                                            {idx > 0 && <span aria-hidden="true" className="text-zinc-400">·</span>}
                                            <span>{meta}</span>
                                        </React.Fragment>
                                    ))}
                                </div>
                            )}

                            <h1
                                className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-[1.12] max-w-3xl"
                                style={{ textWrap: 'balance' }}
                            >
                                {project.title}
                            </h1>
                        </div>
                    </div>
                </motion.div>

                <div className="relative max-w-[1360px] mx-auto px-5 sm:px-8 pt-8 sm:pt-10">
                    {/* 3-Column Desktop Grid: Slim Left TOC | Center Content | Slim Right Links & Tech */}
                    <div className={`grid grid-cols-1 gap-6 lg:gap-7 items-start ${desktopGridClass}`}>
                        {/* Left Sticky Table of Contents Sidebar (Desktop) */}
                        {hasLeftPanel && (
                            <aside className="hidden lg:block lg:sticky lg:top-24">
                                <nav
                                    aria-label="On this page"
                                    className="rounded-2xl bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 p-4 space-y-2.5"
                                >
                                    <h2 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#101218] dark:text-[#F4F5F8] px-2">
                                        On This Page
                                    </h2>
                                    <ul className="space-y-0.5">
                                        {tocSections.map((sec) => {
                                            const isActive = activeTocId === sec.id;
                                            return (
                                                <li key={sec.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() => scrollToSection(sec.id)}
                                                        className={`w-full text-left py-1.5 rounded-lg text-xs leading-snug transition-colors cursor-pointer ${
                                                            sec.level === 3 ? 'pl-5 pr-2.5' : 'px-2.5'
                                                        } ${
                                                            isActive
                                                                ? 'bg-blue-50 dark:bg-blue-500/10 font-semibold text-blue-700 dark:text-blue-400'
                                                                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 hover:text-[#101218] dark:hover:text-[#F4F5F8]'
                                                        }`}
                                                    >
                                                        {sec.title}
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </nav>
                            </aside>
                        )}

                        {/* Post Content Column */}
                        <div className="space-y-6 min-w-0">
                            {/* Mobile Links & Circular Tech Stack Card */}
                            {hasRightPanel && (
                                <div className="lg:hidden rounded-2xl bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 p-5 space-y-4">
                                    {(project.liveDemoUrl || project.githubUrl) && (
                                        <div className="flex flex-wrap gap-2.5">
                                            {project.liveDemoUrl && (
                                                <a
                                                    href={formatUrl(project.liveDemoUrl)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center gap-2 flex-1 min-w-[135px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                                                >
                                                    <span>Live</span>
                                                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                                                </a>
                                            )}
                                            {project.githubUrl && (
                                                <a
                                                    href={formatUrl(project.githubUrl)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center gap-2 flex-1 min-w-[135px] px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#141722] hover:bg-zinc-100 dark:hover:bg-zinc-800/80 border border-zinc-200/90 dark:border-zinc-800/90 text-[#101218] dark:text-[#F4F5F8] text-sm font-semibold transition-colors whitespace-nowrap"
                                                >
                                                    <Github className="w-4 h-4" aria-hidden="true" />
                                                    <span>GitHub Repo</span>
                                                </a>
                                            )}
                                        </div>
                                    )}

                                    {project.technologies?.length > 0 && (
                                        <div className="flex flex-wrap gap-2">
                                            {project.technologies.map((tech) => (
                                                <span
                                                    key={tech}
                                                    className="inline-flex items-center px-3.5 py-1 rounded-full bg-zinc-100 dark:bg-[#141722] border border-zinc-200/90 dark:border-zinc-700/80 font-mono text-xs font-medium text-zinc-700 dark:text-zinc-300"
                                                >
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* README.md Post Content (live from GitHub repo when available) */}
                            {readmeState.loading && !hasReadme && (
                                <div className="space-y-4 py-2" role="status" aria-label="Loading project README">
                                    <div className="h-7 w-48 rounded-lg skeleton-box" />
                                    <div className="h-4 w-full rounded skeleton-box" />
                                    <div className="h-4 w-11/12 rounded skeleton-box" />
                                    <div className="h-4 w-4/5 rounded skeleton-box" />
                                    <div className="h-32 w-full rounded-xl skeleton-box mt-4" />
                                </div>
                            )}

                            {hasReadme ? (
                                <div className="space-y-8">
                                    <ReadmeContent
                                        markdown={readmeState.content}
                                        repoMeta={readmeState.meta}
                                        onOpenImage={openImageInLightbox}
                                    />

                                    {displayScreenshots.length > 0 && (
                                        <section id="screenshots" className="scroll-mt-24 pt-6 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
                                            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
                                                Screenshots
                                            </h2>
                                            <div className={`grid gap-4 pt-1 ${displayScreenshots.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                                                {displayScreenshots.map((shot, idx) => (
                                                    <figure key={`${shot.src}-${idx}`} className="space-y-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openImageInLightbox(shot.src)}
                                                            className="group relative block w-full rounded-xl overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100 dark:bg-[#141722] text-left cursor-pointer"
                                                            aria-label={`Enlarge screenshot: ${shot.alt || project.title}`}
                                                        >
                                                            <SkeletonImage
                                                                src={shot.src}
                                                                alt={shot.alt || `${project.title} screenshot ${idx + 1}`}
                                                                className="aspect-video w-full"
                                                                imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                                                            />
                                                            <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950/75 backdrop-blur-sm text-white font-mono text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">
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
                                        </section>
                                    )}
                                </div>
                            ) : !readmeState.loading && orderedSections.length > 0 && (
                                <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
                                    {orderedSections.map((sec, sIdx) => (
                                        <section
                                            key={sec.id}
                                            id={sec.id}
                                            className={`scroll-mt-24 space-y-4 ${sIdx === 0 ? 'pb-8' : sIdx === orderedSections.length - 1 ? 'pt-8' : 'py-8'} ${orderedSections.length === 1 ? '!py-0' : ''}`}
                                        >
                                            {sec.kind !== 'screenshots' && (
                                                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
                                                    {sec.title}
                                                </h2>
                                            )}

                                            {sec.kind === 'blocks' && sec.blocks && (
                                                <div className="space-y-4">{renderBlocks(sec.blocks)}</div>
                                            )}

                                            {sec.kind === 'screenshots' && (
                                                <div
                                                    className={`grid gap-4 pt-1 ${
                                                        displayScreenshots.length === 1
                                                            ? 'grid-cols-1'
                                                            : 'grid-cols-1 sm:grid-cols-2'
                                                    }`}
                                                >
                                                    {displayScreenshots.map((shot, idx) => (
                                                        <figure key={`${shot.src}-${idx}`} className="space-y-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => openImageInLightbox(shot.src)}
                                                                className="group relative block w-full rounded-xl overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100 dark:bg-[#141722] text-left cursor-pointer"
                                                                aria-label={`Enlarge screenshot: ${shot.alt || project.title}`}
                                                            >
                                                                <SkeletonImage
                                                                    src={shot.src}
                                                                    alt={shot.alt || `${project.title} screenshot ${idx + 1}`}
                                                                    className="aspect-video w-full"
                                                                    imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                                                                />
                                                                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950/75 backdrop-blur-sm text-white font-mono text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">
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
                                </div>
                            )}

                            {/* Previous / Next Project Pagination */}
                            {(prevProject || nextProject) && (
                                <nav
                                    aria-label="Previous and next projects"
                                    className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2"
                                >
                                    {prevProject ? (
                                        <Link
                                            to={`/projects/${prevProject.slug}`}
                                            className="group rounded-2xl p-5 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 hover:border-blue-500/50 transition-colors space-y-1.5 text-left"
                                        >
                                            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-500 dark:text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                                                <span>Previous project</span>
                                            </span>
                                            <p className="font-display text-base font-bold text-[#101218] dark:text-[#F4F5F8]">
                                                {prevProject.title}
                                            </p>
                                        </Link>
                                    ) : (
                                        <div className="hidden sm:block" />
                                    )}

                                    {nextProject && (
                                        <Link
                                            to={`/projects/${nextProject.slug}`}
                                            className="group rounded-2xl p-5 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 hover:border-blue-500/50 transition-colors space-y-1.5 text-left sm:text-right"
                                        >
                                            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-500 dark:text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                <span>Next project</span>
                                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                            </span>
                                            <p className="font-display text-base font-bold text-[#101218] dark:text-[#F4F5F8]">
                                                {nextProject.title}
                                            </p>
                                        </Link>
                                    )}
                                </nav>
                            )}
                        </div>

                        {/* Right Sticky Sidebar: Links & Tech Stack (Desktop) */}
                        {hasRightPanel && (
                            <aside className="hidden lg:block lg:sticky lg:top-24 space-y-4">
                                {(project.liveDemoUrl || project.githubUrl) && (
                                    <div className="rounded-2xl bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 p-4 space-y-2.5">
                                        <h2 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#101218] dark:text-[#F4F5F8]">
                                            Project Links
                                        </h2>
                                        <div className="space-y-2">
                                            {project.liveDemoUrl && (
                                                <a
                                                    href={formatUrl(project.liveDemoUrl)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-[13px] font-semibold transition-colors whitespace-nowrap"
                                                >
                                                    <span>Live</span>
                                                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                                </a>
                                            )}
                                            {project.githubUrl && (
                                                <a
                                                    href={formatUrl(project.githubUrl)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#141722] hover:bg-zinc-100 dark:hover:bg-zinc-800/80 border border-zinc-200/90 dark:border-zinc-800/90 text-[#101218] dark:text-[#F4F5F8] text-[13px] font-semibold transition-colors whitespace-nowrap"
                                                >
                                                    <Github className="w-3.5 h-3.5" aria-hidden="true" />
                                                    <span>GitHub Repo</span>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {project.technologies?.length > 0 && (
                                    <div className="rounded-2xl bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 p-4 space-y-2.5">
                                        <h2 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#101218] dark:text-[#F4F5F8]">
                                            Tech Stack
                                        </h2>
                                        <div className="flex flex-wrap gap-1.5">
                                            {project.technologies.map((tech) => (
                                                <span
                                                    key={tech}
                                                    className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-100 dark:bg-[#141722] border border-zinc-200/90 dark:border-zinc-700/80 font-mono text-[11px] font-medium text-zinc-700 dark:text-zinc-300"
                                                >
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </aside>
                        )}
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
