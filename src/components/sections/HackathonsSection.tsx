import React from 'react';
import { Trophy, ExternalLink, Github, Users, Calendar, MapPin } from 'lucide-react';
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
    <section id="hackathons" className="py-20 bg-[#0B1120] text-white border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <SectionHeading
          title="Hackathons & Competitions"
          subtitle="Rapid prototyping, system architecture, and sprint builds."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sorted.map((hack) => (
            <div
              key={hack.id}
              className="p-6 sm:p-8 rounded-2xl bg-[#131B2E] border border-white/10 hover:border-[#60A5FA]/50 transition-colors flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                {hack.imageUrl?.trim() && (
                  <div className="rounded-xl overflow-hidden border border-white/10 bg-[#0B1120] aspect-[16/9] relative">
                    <img src={hack.imageUrl} alt={hack.name} className="w-full h-full object-cover" />
                    {hack.award && (
                      <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-lg bg-[#0B1120]/90 border border-[#60A5FA]/40 text-[#60A5FA] text-xs font-semibold flex items-center gap-2">
                        <Trophy className="w-4 h-4 shrink-0" />
                        <span className="truncate">{hack.award}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#60A5FA]">{hack.organizer}</span>
                    {hack.location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {hack.location}
                        </span>
                      </>
                    )}
                  </div>

                  <span className="font-mono flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3 h-3" />
                    {hack.date}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white font-display tracking-tight">
                    {hack.name}
                  </h3>
                  <div className="text-sm font-medium text-[#60A5FA] mt-1">
                    Project: {hack.projectTitle}
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  {hack.description}
                </p>

                {hack.technologies && hack.technologies.length > 0 && (
                  <p className="text-xs font-mono text-slate-400 pt-1">
                    {hack.technologies.join(' · ')}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                {hack.teamSize ? (
                  <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    Team of {hack.teamSize}
                  </span>
                ) : <span />}

                <div className="flex items-center gap-3">
                  {hack.githubUrl && (
                    <a
                      href={hack.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white"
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
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#60A5FA] hover:text-white"
                    >
                      <span>Demo</span>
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
