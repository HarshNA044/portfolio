import React, { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectPost } from '../../data/projects';
import { ProjectCard } from '../common/ProjectCard';
import { ProjectsSkeleton } from '../common/Skeleton';

interface ProjectsPageProps {
  projects: ProjectPost[];
  isLoading?: boolean;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  projects = [],
  isLoading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState<string>('All');

  const technologies = useMemo(() => {
    const unique = new Set<string>();
    projects.forEach((p) => {
      p.technologies.forEach((tech) => {
        const clean = tech.trim();
        if (clean) unique.add(clean);
      });
    });
    return ['All', ...Array.from(unique).sort((a, b) => a.localeCompare(b))];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesTech =
        selectedTech === 'All' ||
        project.technologies.some((t) => t.toLowerCase() === selectedTech.toLowerCase());

      if (!matchesTech) return false;
      if (!q) return true;

      return (
        project.title.toLowerCase().includes(q) ||
        project.tagline.toLowerCase().includes(q) ||
        project.shortDescription.toLowerCase().includes(q) ||
        project.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, searchQuery, selectedTech]);

  const hasActiveFilters = searchQuery.trim().length > 0 || selectedTech !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedTech('All');
  };

  return (
    <section className="relative min-h-[75vh] overflow-hidden py-14 sm:py-20 bg-[#F8F9FC] dark:bg-[#090A0F] text-[#101218] dark:text-[#F4F5F8]">
      {/* Ambient top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] studio-glow opacity-80"
      />

      <div className="relative max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
        {/* Page Header */}
        <header className="space-y-3 pb-8 border-b border-zinc-200/90 dark:border-zinc-800/90">
          <p className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400">
            Archive
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-balance text-[#101218] dark:text-[#F4F5F8]">
            Projects
          </h1>
          <p className="text-base text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
            Case studies and engineering write-ups covering full-stack web apps, developer tools, and applied AI systems. Select any card to read the full post.
          </p>
        </header>

        {/* Search, Filter Chips & Result Counter */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative w-full max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects by title, topic, or tech..."
                aria-label="Search projects"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 text-sm text-[#101218] dark:text-[#F4F5F8] placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-zinc-400 hover:text-[#101218] dark:hover:text-[#F4F5F8] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-4 font-mono text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
              <span className="tabular-nums">
                Showing {filteredProjects.length} of {projects.length}{' '}
                {projects.length === 1 ? 'project' : 'projects'}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 transition-colors"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter projects by technology"
            className="flex flex-wrap items-center gap-2"
          >
            {technologies.map((tech) => {
              const isActive = selectedTech === tech;
              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() => setSelectedTech(tech)}
                  aria-pressed={isActive}
                  className={`px-3.5 py-1.5 rounded-xl font-mono text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-blue-600 dark:bg-blue-500 border-blue-600 dark:border-blue-500 text-white shadow-sm shadow-blue-500/20'
                      : 'bg-white dark:bg-[#101219] border-zinc-200/90 dark:border-zinc-800/90 text-zinc-600 dark:text-zinc-400 hover:text-[#101218] dark:hover:text-[#F4F5F8] hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  {tech}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Card Grid */}
        {isLoading ? (
          <ProjectsSkeleton />
        ) : filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(idx * 0.05, 0.25),
                  ease: EASE_OUT,
                }}
                className="flex"
              >
                <div className="w-full">
                  <ProjectCard project={project} priority={idx < 3} />
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/60 dark:bg-[#101219]/60 p-12 text-center space-y-4">
            <p className="font-display text-xl font-semibold text-[#101218] dark:text-[#F4F5F8]">
              No matching projects found
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Try a different keyword or reset the active technology filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold transition-colors"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
