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

  return (
    <section id="resume" className="py-20 bg-[#F6F7F9] text-[#0F172A] border-t border-slate-200">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <SectionHeading
          title="Resume & Credentials"
          subtitle={
            portfolioData?.profile?.name
              ? `Official resume and engineering credentials for ${portfolioData.profile.name}.`
              : 'Official verified resume document and credentials.'
          }
        />

        <div className="max-w-4xl mx-auto">
          <div className="p-8 sm:p-10 rounded-2xl bg-white border border-slate-200">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex gap-5 text-center md:text-left flex-col md:flex-row items-center md:items-start">
                <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] border border-blue-200 text-[#2563EB] flex items-center justify-center shrink-0">
                  <FileText className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] font-display">
                    {activeResume?.fileName || 'Resume.pdf'}
                  </h3>

                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs font-mono text-[#64748B]">
                    <span>{formatFileSize(activeResume?.fileSize)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Updated {activeResume?.uploadedAt ? new Date(activeResume.uploadedAt).toLocaleDateString() : 'Recently'}
                    </span>
                  </div>

                  {activeResume?.parsedSummary && (
                    <p className="text-xs text-[#475569] max-w-md pt-1 leading-relaxed">
                      {activeResume.parsedSummary}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
                {activeResume?.fileUrl && (
                  <a
                    href={activeResume.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#F6F7F9] hover:bg-slate-100 border border-slate-200 text-[#0F172A] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <Eye className="w-4 h-4 text-[#2563EB]" />
                    <span>View PDF</span>
                  </a>
                )}

                <a
                  href="/api/resume/download-active"
                  download
                  className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Download Resume</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
