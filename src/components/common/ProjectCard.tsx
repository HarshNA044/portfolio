import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ProjectPost } from '../../data/projects';
import { SkeletonImage } from './Skeleton';

interface ProjectCardProps {
  project: ProjectPost;
  variant?: 'default' | 'featured';
  priority?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  variant = 'default',
  priority = false,
}) => {
  const cardRef = useRef<HTMLAnchorElement | null>(null);
  const isFeatured = variant === 'featured';

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <Link
      ref={cardRef}
      to={`/projects/${project.slug}`}
      onMouseMove={handleMouseMove}
      aria-label={`Read case study for ${project.title}`}
      className="card-glow group flex flex-col h-full rounded-2xl bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 shadow-sm shadow-black/[0.03] dark:shadow-black/30 transition-all duration-300 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-blue-500 overflow-hidden"
    >
      {/* Full-Width Browser-Window Frame around Cover Image */}
      <div className="w-full overflow-hidden border-b border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-50 dark:bg-[#141722]">
        {/* Tiny Browser Chrome */}
        <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/70 dark:bg-[#131620]">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-700 group-hover:bg-blue-500 transition-colors duration-300" />
            <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-700 group-hover:bg-violet-500 transition-colors duration-300 delay-75" />
            <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-700 group-hover:bg-blue-400 transition-colors duration-300 delay-100" />
          </div>
          <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-500 truncate">
            harsh.dev/projects/{project.slug}
          </span>
        </div>

        {/* Full-Width Aspect-Video Cover */}
        <div className="aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-[#0D0F16]">
          <SkeletonImage
            src={project.coverImage}
            alt={project.coverAlt || `${project.title} cover preview`}
            loading={priority ? 'eager' : 'lazy'}
            className="w-full h-full"
            imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
        </div>
      </div>

      {/* Card Content */}
      <div
        className={`flex flex-col flex-1 justify-between gap-5 ${
          isFeatured ? 'p-6 sm:p-7' : 'p-5 sm:p-6'
        }`}
      >
        <div className="space-y-3">
          {/* Top Metadata & Sliding Circular Arrow */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-xs text-zinc-500 dark:text-zinc-400 min-w-0 truncate">
              <span>{project.displayDate}</span>
              <span aria-hidden="true">·</span>
              <span>{project.readingTime}</span>
            </div>

            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 shrink-0"
            >
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>

          <h3
            className={`font-display font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors ${
              isFeatured ? 'text-2xl sm:text-[1.75rem] leading-tight' : 'text-lg sm:text-xl leading-snug'
            }`}
          >
            {project.title}
          </h3>

          <p
            className={`text-zinc-600 dark:text-zinc-400 leading-relaxed ${
              isFeatured ? 'text-[15px] sm:text-base line-clamp-3' : 'text-sm line-clamp-2'
            }`}
          >
            {project.shortDescription}
          </p>
        </div>

        {/* Bottom Unboxed Tech Stack + Sliding Read Cue */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2.5">
          {project.technologies.length > 0 && (
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {project.technologies.slice(0, isFeatured ? 6 : 4).join(' · ')}
              {!isFeatured && project.technologies.length > 4
                ? ` · +${project.technologies.length - 4}`
                : ''}
            </p>
          )}

          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-blue-600 dark:text-blue-400 opacity-80 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
            <span>Read case study</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
        </div>
      </div>
    </Link>
  );
};
