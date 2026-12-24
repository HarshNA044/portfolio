import React from 'react';
import {
  FolderGit2,
  Cpu,
  Award,
  Flame,
  FileText,
  Sparkles,
  ArrowRight,
  Upload,
  Eye,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
  Briefcase
} from 'lucide-react';
import { FullPortfolioData, AdminTab } from '../../../types/portfolio';

interface OverviewTabProps {
  data: FullPortfolioData;
  onNavigateTab?: (tab: AdminTab) => void;
  onNavigate?: (tab: AdminTab) => void;
  onPreview?: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  data,
  onNavigateTab: propsOnNavigateTab,
  onNavigate,
  onPreview
}) => {
  const onNavigateTab = onNavigate || propsOnNavigateTab || (() => {});
  const stats = [
    { label: 'Experience', count: data.experience?.length || 0, tab: 'experience' as AdminTab, icon: <Briefcase className="w-5 h-5 text-blue-400" /> },
    { label: 'Projects', count: data.projects?.length || 0, tab: 'projects' as AdminTab, icon: <FolderGit2 className="w-5 h-5 text-indigo-400" /> },
    { label: 'Skills', count: data.skills?.length || 0, tab: 'skills' as AdminTab, icon: <Cpu className="w-5 h-5 text-emerald-400" /> },
    { label: 'Certifications', count: data.certifications?.length || 0, tab: 'certifications' as AdminTab, icon: <Award className="w-5 h-5 text-amber-400" /> },
  ];

  const activeResume = (data.resumes || []).find(r => r.isActive) || data.resumes?.[0];
  const hasNoData = !data.profile?.name && (data.skills?.length || 0) === 0 && (data.projects?.length || 0) === 0;

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header welcome banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-950/40 via-zinc-900 to-purple-950/30 border border-zinc-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Developer CMS Active</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white font-['Space_Grotesk']">
            {data.profile?.name ? `Welcome back, ${data.profile.name}` : 'Welcome to Your Portfolio CMS'}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
            {hasNoData
              ? 'Upload your resume PDF in the Resume tab. The AI parser will automatically extract your credentials, skills, experience, and projects.'
              : 'Keep your portfolio synced across projects, experience, and credentials with zero manual friction.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => onNavigateTab('resume')}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Upload & Parse Resume</span>
          </button>
          <button
            onClick={onPreview}
            className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-indigo-400" />
            <span>View Portfolio</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => (
          <div
            key={idx}
            onClick={() => onNavigateTab(s.tab)}
            className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                {s.icon}
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-300 group-hover:translate-x-0.5 transition-all" />
            </div>
            <div className="text-2xl font-bold text-white font-mono">{s.count}</div>
            <div className="text-xs text-zinc-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Two Columns: Active Resume Status & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Active Resume Status Card */}
        <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Active Resume Version</span>
            </h3>
            <button
              onClick={() => onNavigateTab('resume')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer"
            >
              Manage Resume →
            </button>
          </div>

          {activeResume ? (
            <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-zinc-200 truncate font-mono">
                  {activeResume.fileName}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Active
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono text-zinc-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {activeResume.uploadedAt ? new Date(activeResume.uploadedAt).toLocaleDateString() : 'Recently'}
                </span>
                <span>•</span>
                <span>{(activeResume.fileSize ? activeResume.fileSize / 1024 : 0).toFixed(0)} KB</span>
              </div>

              {activeResume.parsedSummary && (
                <p className="text-xs text-zinc-400 leading-relaxed border-t border-zinc-900 pt-2">
                  {activeResume.parsedSummary}
                </p>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-dashed border-zinc-800 text-center space-y-2">
              <Upload className="w-6 h-6 text-zinc-600 mx-auto" />
              <p className="text-xs font-medium text-zinc-300">No Resume Uploaded</p>
              <p className="text-[11px] text-zinc-500">
                Upload your resume to automatically generate all portfolio sections.
              </p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigateTab('resume')}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Upload & Parse Resume with AI</span>
            </button>
          </div>
        </div>

        {/* Quick Jump / Actions Card */}
        <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
          <h3 className="text-base font-bold text-white font-['Space_Grotesk']">
            Management Shortcuts
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={() => onNavigateTab('projects')}
              className="p-3.5 rounded-2xl bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 text-left transition-all hover:bg-zinc-900 cursor-pointer"
            >
              <div className="text-xs font-semibold text-zinc-200">Manage Projects</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Showcase repositories & live apps</div>
            </button>

            <button
              onClick={() => onNavigateTab('skills')}
              className="p-3.5 rounded-2xl bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 text-left transition-all hover:bg-zinc-900 cursor-pointer"
            >
              <div className="text-xs font-semibold text-zinc-200">Tech Stack</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Languages, tools & frameworks</div>
            </button>

            <button
              onClick={() => onNavigateTab('experience')}
              className="p-3.5 rounded-2xl bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 text-left transition-all hover:bg-zinc-900 cursor-pointer"
            >
              <div className="text-xs font-semibold text-zinc-200">Work Experience</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Roles, internships & history</div>
            </button>

            <button
              onClick={() => onNavigateTab('certifications')}
              className="p-3.5 rounded-2xl bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 text-left transition-all hover:bg-zinc-900 cursor-pointer"
            >
              <div className="text-xs font-semibold text-zinc-200">Certifications</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Badges, licenses & credentials</div>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
