import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectPost } from '../../data/projects';
import { ProjectCard } from '../common/ProjectCard';
import { ProjectsSkeleton } from '../common/Skeleton';

interface ProjectsSectionProps {
  projects: ProjectPost[];
  isLoading?: boolean;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects = [],
  isLoading = false,
}) => {
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const displayProjects = featured.length >= 3 ? featured : projects.slice(0, 3);

  return (
    <section
      id="projects"
      className="py-20 sm:py-24 bg-[#F8F9FC] dark:bg-[#090A0F] border-b border-zinc-200/90 dark:border-zinc-800/90"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-zinc-200/90 dark:border-zinc-800/90">
          <div className="space-y-2 max-w-xl">
            <p className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400">
              Selected Work
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance text-[#101218] dark:text-[#F4F5F8]">
              Featured Projects
            </h2>
            <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
              A curated look at recent builds across full-stack web apps, developer tools, and applied AI.
            </p>
          </div>

          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <span>All projects ({projects.length})</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Responsive 3-Column Desktop Grid */}
        {isLoading ? (
          <ProjectsSkeleton />
        ) : displayProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {displayProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.06, ease: EASE_OUT }}
                className="flex"
              >
                <div className="w-full">
                  <ProjectCard project={project} priority={idx === 0} />
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 p-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Projects will appear here soon.
          </div>
        )}
      </div>
    </section>
  );
};
