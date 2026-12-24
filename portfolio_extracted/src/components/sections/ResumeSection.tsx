import React from 'react';
import { FileText, FileDown, Eye, Clock } from 'lucide-react';
import { ResumeVersion, FullPortfolioData } from '../../types/portfolio';
import { SectionHeading } from '../common/SectionHeading';

interface ResumeSectionProps {
  resumes: ResumeVersion[];
  portfolioData?: FullPortfolioData;
}

export const ResumeSection: React.FC<ResumeSectionProps> = ({ resumes = [], portfolioData }) => {
  const activeResume = resumes.find((r) => r.isActive) || resumes[0];

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'PDF Document';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const highlights: { value: string; label: string; color: string }[] = [];

  const firstEdu = portfolioData?.education?.[0];
  if (firstEdu?.degree || firstEdu?.institution) {
    highlights.push({
      value: firstEdu.degree || 'Degree',
      label: firstEdu.institution || 'Education',
      color: 'text-white'
    });
  }

  if (firstEdu?.grade) {
    highlights.push({
      value: firstEdu.grade,
      label: 'GPA / Grade',
      color: 'text-emerald-400'
    });
  }

  const expCount = portfolioData?.experience?.length || 0;
  if (expCount > 0) {
    highlights.push({
      value: `${expCount}+`,
      label: expCount === 1 ? 'Role / Experience' : 'Roles / Experiences',
      color: 'text-indigo-400'
    });
  }

  const projCount = portfolioData?.projects?.length || 0;
  if (projCount > 0) {
    highlights.push({
      value: `${projCount}`,
      label: projCount === 1 ? 'Featured Project' : 'Featured Projects',
      color: 'text-purple-400'
    });
  }

  const hackCount = portfolioData?.hackathons?.length || 0;
  if (highlights.length < 4 && hackCount > 0) {
    highlights.push({
      value: `${hackCount}`,
      label: hackCount === 1 ? 'Hackathon' : 'Hackathons',
      color: 'text-amber-400'
    });
  }

  const certCount = portfolioData?.certifications?.length || 0;
  if (highlights.length < 4 && certCount > 0) {
    highlights.push({
      value: `${certCount}`,
      label: certCount === 1 ? 'Certification' : 'Certifications',
      color: 'text-cyan-400'
    });
  }

  return (
    <section id="resume" className="py-20 border-t border-zinc-850 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          title="Resume & Credentials"
          subtitle={
            portfolioData?.profile?.name
              ? `Official resume and engineering credentials for ${portfolioData.profile.name}.`
              : 'Official verified resume document and credentials.'
          }
        />

        <div className="max-w-4xl mx-auto">
          <div className="p-8 sm:p-10 rounded-3xl bg-zinc-900/70 border border-zinc-800 shadow-2xl relative overflow-hidden backdrop-blur-sm">
            
            {/* Background Accent glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

            <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
              
              <div className="flex items-start gap-5 text-center md:text-left flex-col md:flex-row items-center md:items-start">
                <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-600/10">
                  <FileText className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold text-white font-['Space_Grotesk']">
                    {activeResume?.fileName || 'Resume.pdf'}
                  </h3>

                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs font-mono text-zinc-400">
                    <span>{formatFileSize(activeResume?.fileSize)}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      Updated {activeResume?.uploadedAt ? new Date(activeResume.uploadedAt).toLocaleDateString() : 'Recently'}
                    </span>
                  </div>

                  {activeResume?.parsedSummary && (
                    <p className="text-xs text-zinc-400 max-w-md pt-1 leading-relaxed">
                      {activeResume.parsedSummary}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
                {activeResume?.fileUrl && (
                  <a
                    href={activeResume.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-indigo-400" />
                    <span>View PDF</span>
                  </a>
                )}

                <a
                  href="/api/resume/download-active"
                  download
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Download Resume</span>
                </a>
              </div>

            </div>

            {/* Resume Highlights Summary Strip - only rendered when real stats exist */}
            {highlights.length > 0 && (
              <div className="mt-8 pt-6 border-t border-zinc-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                {highlights.map((h, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800/60">
                    <div className={`text-lg font-bold font-mono ${h.color}`}>{h.value}</div>
                    <div className="text-[11px] text-zinc-500 truncate">{h.label}</div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      </div>
    </section>
  );
};
