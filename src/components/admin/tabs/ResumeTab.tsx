import React, { useState, useRef } from 'react';
import {
  FullPortfolioData,
  ResumeVersion,
  EducationItem,
  SkillItem,
  ExperienceItem,
  ProjectItem,
  CertificationItem,
  ParsedResumeData
} from '../../../types/portfolio';
import { api } from '../../../services/api';
import { ResumeDiffReview } from '../ResumeDiffReview';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Download,
  ExternalLink,
  Sparkles,
  RefreshCw,
  Cpu,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Award,
  Clock
} from 'lucide-react';

interface ResumeTabProps {
  portfolioData: FullPortfolioData;
  onUpdatePortfolio: (updated: FullPortfolioData) => void;
  onAutoSaveSuccess?: (updated: FullPortfolioData) => void;
}

export const ResumeTab: React.FC<ResumeTabProps> = ({
  portfolioData,
  onUpdatePortfolio,
  onAutoSaveSuccess
}) => {
  const [isParsing, setIsParsing] = useState(false);
  const [parsingStep, setParsingStep] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [lastParsedData, setLastParsedData] = useState<ParsedResumeData | null>(null);
  const [pendingExtractedData, setPendingExtractedData] = useState<ParsedResumeData | null>(null);
  const [pendingFileMeta, setPendingFileMeta] = useState<{ fileName: string; fileSize?: number | string; fileUrl?: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeResumeVersion =
    portfolioData.resumes?.find((r) => r.isActive) ||
    portfolioData.resumes?.[0];

  const currentPdfUrl =
    portfolioData.resume?.pdfUrl ||
    activeResumeVersion?.fileUrl ||
    '/api/resume/download-active';

  const handleProcessFile = async (file: File) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setErrorMessage('Please upload a valid PDF document (.pdf).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('File size exceeds the 15MB limit. Please upload a smaller PDF.');
      return;
    }

    setIsParsing(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    setParsingStep('Uploading resume PDF document to server...');

    try {
      setParsingStep('Reading PDF structure and extracting text stream...');
      const response = await api.uploadAndParseResume(file);

      if (!response.success) {
        throw new Error(response.error || 'Failed to upload and parse resume');
      }

      setParsingStep('Gemini AI parsing complete! Comparing with current website content...');

      const extracted = response.extractedData || {};
      setLastParsedData(extracted);
      setPendingExtractedData(extracted);
      setPendingFileMeta({
        fileName: file.name,
        fileSize: file.size,
        fileUrl: response.resumeVersion?.fileUrl || currentPdfUrl
      });

      setSuccessMessage(
        `Resume "${file.name}" parsed! Compare the changes below and choose which content to accept or keep from your current website.`
      );
    } catch (err: any) {
      console.error('Error uploading/parsing resume:', err);
      setErrorMessage(err.message || 'Failed to upload and parse resume document.');
    } finally {
      setIsParsing(false);
      setParsingStep('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleProcessFile(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white font-['Space_Grotesk']">
              Resume & Auto-Parser
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Upload your official resume PDF here. It will be hosted for recruiters to download and automatically parsed using AI to update your portfolio sections.
            </p>
          </div>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-start gap-3 text-emerald-300 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-semibold text-emerald-200">{successMessage}</p>
            <p className="text-emerald-400/80 mt-1">
              Skills, projects, work experience, and personal profile have been directly updated in your portfolio. Click <strong>Save changes</strong> in the top header bar to persist them.
            </p>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 flex items-start gap-3 text-rose-300 animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-semibold text-rose-200">Resume Upload & Parse Error</p>
            <p className="text-rose-400/80 mt-1">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Interactive Resume Changes Diff & Selection Interface */}
      {pendingExtractedData && (
        <ResumeDiffReview
          currentData={portfolioData}
          extractedData={pendingExtractedData}
          newResumeMeta={pendingFileMeta || undefined}
          onApplyChanges={async (merged) => {
            onUpdatePortfolio(merged);
            setPendingExtractedData(null);
            setPendingFileMeta(null);
            try {
              const saveRes = await api.savePortfolio(merged);
              if (saveRes.success) {
                onAutoSaveSuccess?.(merged);
              }
            } catch (saveErr) {
              console.warn('Auto-save error:', saveErr);
            }
            setSuccessMessage(
              'Selected resume changes merged and updated on your website successfully!'
            );
          }}
          onCancel={() => {
            setPendingExtractedData(null);
            setPendingFileMeta(null);
          }}
        />
      )}

      {/* THE ONLY UPLOAD OPTION IN ADMIN DASHBOARD */}
      <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Upload Resume Document</span>
          </h3>
          <span className="text-[11px] font-mono text-zinc-500">
            PDF only • Max 15MB
          </span>
        </div>

        {/* Drag & Drop Upload Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isParsing && fileInputRef.current?.click()}
          className={`p-8 sm:p-10 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center cursor-pointer ${
            isDragging
              ? 'border-indigo-500 bg-indigo-500/10 scale-[1.005]'
              : 'border-zinc-750 hover:border-indigo-500/60 bg-zinc-950/40 hover:bg-zinc-950/70'
          } ${isParsing ? 'pointer-events-none opacity-80' : ''}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="hidden"
            id="resume-file-input"
          />

          {isParsing ? (
            <div className="py-4 flex flex-col items-center space-y-3">
              <div className="w-12 h-12 rounded-full border-3 border-indigo-500/30 border-t-indigo-500 animate-spin flex items-center justify-center" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-white">
                  Uploading & Parsing Resume...
                </p>
                <p className="text-xs text-indigo-300 font-mono">
                  {parsingStep || 'Processing document structure...'}
                </p>
              </div>
            </div>
          ) : (
            <div className="py-2 flex flex-col items-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
                <UploadCloud className="w-7 h-7" />
              </div>
              <div className="space-y-1 max-w-md">
                <p className="text-sm font-semibold text-white">
                  Drop your resume PDF here, or <span className="text-indigo-400 underline decoration-indigo-400/50 underline-offset-4">browse files</span>
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Upload your official resume. It will be stored as your downloadable resume and automatically parsed with AI to populate your portfolio sections.
                </p>
              </div>
              <button
                type="button"
                className="mt-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 flex items-center gap-2 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                <FileText className="w-4 h-4" />
                <span>Choose Resume PDF</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Active Official Resume Status */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Active Official Resume</span>
          </h3>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Live on Portfolio
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate font-mono">
                {activeResumeVersion?.fileName || 'Official_Resume.pdf'}
              </p>
              <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono mt-0.5">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-zinc-500" />
                  {portfolioData.resume?.lastUpdated || 'Recently updated'}
                </span>
                <span>•</span>
                <span>{portfolioData.resume?.fileSize || 'PDF Document'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={currentPdfUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
              <span>Preview</span>
            </a>
            <a
              href={currentPdfUrl}
              download="Resume.pdf"
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-xs font-medium text-zinc-300 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-zinc-400" />
              <span>Replace</span>
            </button>
          </div>
        </div>

        {/* ATS Compatibility Badge */}
        <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800/80 flex items-center gap-2.5 text-xs text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>ATS-compatible PDF structure formatted for recruiter downloading and automated parsing.</span>
        </div>
      </div>

      {/* Extracted Sections Preview (if parsed during session or from active resume) */}
      {lastParsedData && (
        <div className="p-6 rounded-3xl bg-zinc-900/60 border border-indigo-500/30 space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Extracted & Applied Credentials Summary</span>
            </h3>
            <span className="text-xs text-emerald-400 font-mono">
              Auto-Merged to Portfolio
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                <span>Skills</span>
              </div>
              <div className="text-lg font-bold text-white font-mono">
                {lastParsedData.skills?.length || 0}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                <FolderGit2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Projects</span>
              </div>
              <div className="text-lg font-bold text-white font-mono">
                {lastParsedData.projects?.length || 0}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                <span>Experience</span>
              </div>
              <div className="text-lg font-bold text-white font-mono">
                {lastParsedData.experience?.length || 0}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                <span>Education</span>
              </div>
              <div className="text-lg font-bold text-white font-mono">
                {lastParsedData.education?.length || 0}
              </div>
            </div>
          </div>

          {lastParsedData.skills && lastParsedData.skills.length > 0 && (
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-2">
              <p className="text-xs font-semibold text-zinc-300">Extracted Skills Detected:</p>
              <div className="flex flex-wrap gap-1.5">
                {lastParsedData.skills.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Display Metadata Customization */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-200">
          Display Labels (Optional)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
              Last Updated Display Label
            </label>
            <input
              type="text"
              value={portfolioData.resume?.lastUpdated || ''}
              onChange={(e) =>
                onUpdatePortfolio({
                  ...portfolioData,
                  resume: {
                    ...portfolioData.resume,
                    pdfUrl: currentPdfUrl,
                    lastUpdated: e.target.value,
                    fileSize: portfolioData.resume?.fileSize || '142 KB'
                  }
                })
              }
              placeholder="e.g. November 2024"
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
              Display File Size Label
            </label>
            <input
              type="text"
              value={portfolioData.resume?.fileSize || '142 KB'}
              onChange={(e) =>
                onUpdatePortfolio({
                  ...portfolioData,
                  resume: {
                    ...portfolioData.resume,
                    pdfUrl: currentPdfUrl,
                    lastUpdated: portfolioData.resume?.lastUpdated || 'Recently updated',
                    fileSize: e.target.value
                  }
                })
              }
              placeholder="e.g. 142 KB"
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
