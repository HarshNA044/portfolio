import React from 'react';
import { Trophy, Award, ExternalLink, FileText, Calendar, Medal } from 'lucide-react';
import { AchievementItem } from '../../types/portfolio';

interface AchievementsSectionProps {
  achievements: AchievementItem[];
}

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({
  achievements = []
}) => {
  if (!achievements || achievements.length === 0) {
    return null;
  }

  const sortedAchievements = [...achievements].sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <section id="achievements" className="py-[100px] bg-gradient-to-b from-slate-50 via-amber-50/15 to-white text-[var(--text-light)] relative overflow-hidden">
      {/* Ambient golden glow */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-yellow-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1080px] mx-auto px-6 relative z-10">
        
        {/* Section Head with Gradient Tag */}
        <div className="mb-14 max-w-[640px]">
          <div className="inline-flex items-center gap-1.5 font-mono text-[12.5px] font-semibold mb-2.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-amber-500/15 text-amber-800 border border-amber-300/60 shadow-xs">
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            <span>HONORS &amp; RECOGNITIONS</span>
          </div>
          <h2 className="font-display text-[34px] sm:text-[40px] font-bold tracking-tight text-slate-900">
            Honors &amp; achievements
          </h2>
          <p className="text-[15px] text-slate-600 mt-2">
            Competitive programming finishes, scholarship distinctions, and hackathon awards.
          </p>
        </div>

        {/* Elevated Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sortedAchievements.map((item, idx) => (
            <div
              key={item.id || idx}
              className="relative bg-white rounded-2xl p-6 border border-slate-200/90 hover:border-amber-400/60 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_14px_34px_-6px_rgba(245,158,11,0.15)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group overflow-hidden"
            >
              {/* Top accent */}
              <div className="absolute top-0 left-0 right-0 h-[3.5px] bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-500" />

              <div className="space-y-3.5">
                {/* Optional Image */}
                {item.imageUrl?.trim() && (
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/9] mb-3">
                    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-md shadow-amber-500/25">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  {item.date && (
                    <span className="text-[12px] font-mono text-slate-500 flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200/60">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {item.date}
                    </span>
                  )}
                </div>

                {item.positionOrResult && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[12px] font-bold font-mono shadow-sm shadow-amber-500/20">
                    <Medal className="w-3.5 h-3.5 text-white" />
                    <span>{item.positionOrResult}</span>
                  </div>
                )}

                <h3 className="font-display text-[18px] font-bold text-slate-900 group-hover:text-[var(--primary)] transition-colors leading-snug">
                  {item.title}
                </h3>

                {item.organization && (
                  <span className="text-[13px] font-semibold text-[var(--primary)] block">
                    {item.organization}
                  </span>
                )}

                {item.description && (
                  <p className="text-[14px] text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>

              {/* Links */}
              {(item.externalUrl || item.documentUrl) && (
                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[12.5px] font-medium">
                  {item.externalUrl && (
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--primary)] hover:underline font-semibold"
                    >
                      <span>Event Details</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {item.documentUrl && (
                    <a
                      href={item.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-mono text-[12px]"
                    >
                      <FileText className="w-3.5 h-3.5 text-[var(--primary)]" />
                      <span>Certificate</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
