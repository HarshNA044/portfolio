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
    <section id="activities" className="py-20 bg-[#F6F7F9] text-[#0F172A] border-t border-slate-200">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <SectionHeading
          title="Contributions & Activities"
          subtitle="Open-source maintainership, technical mentorship, and leadership."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sorted.map((item) => (
            <div
              key={item.id}
              className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 transition-colors flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-blue-200 text-[#2563EB] flex items-center justify-center">
                      {item.category === 'Open Source' ? (
                        <GitPullRequest className="w-4 h-4" />
                      ) : item.category === 'Mentorship' ? (
                        <HeartHandshake className="w-4 h-4" />
                      ) : (
                        <Users2 className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-[#2563EB] block font-mono">
                        {item.category}
                      </span>
                      <span className="text-xs text-[#64748B]">{item.organization}</span>
                    </div>
                  </div>

                  <span className="text-xs font-mono text-[#64748B] flex items-center gap-1 tabular-nums">
                    <Calendar className="w-3 h-3" />
                    {item.startDate} – {item.endDate}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] font-display">
                  {item.title}
                </h3>

                <p className="text-sm text-[#475569] leading-relaxed">
                  {item.description}
                </p>

                {item.impact && (
                  <div className="p-3 rounded-xl bg-[#F6F7F9] border border-slate-200 text-xs text-[#0F172A] flex items-start gap-2">
                    <Star className="w-3.5 h-3.5 text-[#2563EB] mt-0.5 shrink-0" />
                    <span>Impact: {item.impact}</span>
                  </div>
                )}
              </div>

              {item.externalUrl && (
                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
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
