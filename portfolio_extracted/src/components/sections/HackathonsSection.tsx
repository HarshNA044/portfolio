import React from 'react';
import { Flame, Trophy, ExternalLink, Github, Users, Calendar, MapPin, Sparkles } from 'lucide-react';
import { HackathonItem } from '../../types/portfolio';
import { SectionHeading } from '../common/SectionHeading';

interface HackathonsSectionProps {
  hackathons: HackathonItem[];
}

export const HackathonsSection: React.FC<HackathonsSectionProps> = ({
  hackathons = []
}) => {
  const sorted = [...hackathons].sort((a, b) => a.order - b.order);

  return (
    <section id="hackathons" className="py-20 border-t border-zinc-850 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Hackathons & Competitions"
          subtitle="Rapid prototyping, hardware-software co-design, and 36-hour sprint builds."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {sorted.map((hack) => (
            <div
              key={hack.id}
              className="p-6 sm:p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 transition-all duration-300 backdrop-blur-sm flex flex-col justify-between space-y-6 group"
            >
              <div className="space-y-4">
                {/* Optional Image / Banner */}
                {hack.imageUrl?.trim() && (
                  <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 aspect-[16/9] relative">
                    <img src={hack.imageUrl} alt={hack.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    {hack.award && (
                      <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl bg-black/85 backdrop-blur-md border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-2 shadow-lg">
                        <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="truncate">{hack.award}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {hack.organizer}
                    </span>
                    {hack.location && (
                      <span className="text-xs text-zinc-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-zinc-500" />
                        {hack.location}
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-mono text-zinc-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {hack.date}
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl font-bold text-white font-['Space_Grotesk'] tracking-tight group-hover:text-indigo-300 transition-colors">
                    {hack.name}
                  </h3>
                  <div className="text-sm font-semibold text-emerald-400 mt-1 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>Project: {hack.projectTitle}</span>
                  </div>
                </div>

                <p className="text-sm text-zinc-300 leading-relaxed">
                  {hack.description}
                </p>

                {/* Tech Pills */}
                {hack.technologies && hack.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {hack.technologies.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom links */}
              <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between gap-3">
                {hack.teamSize && (
                  <span className="text-xs font-mono text-zinc-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-zinc-500" />
                    Team of {hack.teamSize}
                  </span>
                )}

                <div className="flex items-center gap-3">
                  {hack.githubUrl && (
                    <a
                      href={hack.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-300 hover:text-white"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Code</span>
                    </a>
                  )}
                  {hack.projectUrl && (
                    <a
                      href={hack.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                      <span>Devpost / Demo</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
