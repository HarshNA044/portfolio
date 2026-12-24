import React from 'react';
import { Users2, ExternalLink, Calendar, GitPullRequest, Star, HeartHandshake } from 'lucide-react';
import { ActivityItem } from '../../types/portfolio';
import { SectionHeading } from '../common/SectionHeading';

interface ActivitiesSectionProps {
  activities: ActivityItem[];
}

export const ActivitiesSection: React.FC<ActivitiesSectionProps> = ({
  activities = []
}) => {
  const sorted = [...activities].sort((a, b) => a.order - b.order);

  return (
    <section id="activities" className="py-20 border-t border-zinc-850 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Contributions & Activities"
          subtitle="Open-source maintainership, technical mentorship, and collegiate club leadership."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sorted.map((item) => (
            <div
              key={item.id}
              className="p-6 sm:p-7 rounded-3xl bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 transition-all duration-300 backdrop-blur-sm flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
                      {item.category === 'Open Source' ? (
                        <GitPullRequest className="w-4 h-4" />
                      ) : item.category === 'Mentorship' ? (
                        <HeartHandshake className="w-4 h-4" />
                      ) : (
                        <Users2 className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-purple-400 block font-mono">
                        {item.category}
                      </span>
                      <span className="text-xs text-zinc-400">{item.organization}</span>
                    </div>
                  </div>

                  <span className="text-xs font-mono text-zinc-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {item.startDate} — {item.endDate}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-purple-300 transition-colors font-['Space_Grotesk']">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {item.description}
                </p>

                {item.impact && (
                  <div className="p-3 rounded-2xl bg-purple-500/5 border border-purple-500/15 text-xs text-purple-300 flex items-start gap-2">
                    <Star className="w-3.5 h-3.5 text-purple-400 mt-0.5 shrink-0" />
                    <span>Impact: {item.impact}</span>
                  </div>
                )}
              </div>

              {item.externalUrl && (
                <div className="pt-3 border-t border-zinc-800/80 flex justify-end">
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                  >
                    <span>Learn More</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
