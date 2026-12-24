import React from 'react';
import {
  LayoutDashboard,
  User,
  Info,
  GraduationCap,
  Cpu,
  Briefcase,
  FolderGit2,
  Award,
  Trophy,
  Flame,
  Users2,
  FileText,
  Sparkles,
  Image as ImageIcon,
  Settings,
  ChevronRight
} from 'lucide-react';
import { AdminTab } from '../../types/portfolio';

export type { AdminTab };

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  counts: {
    education: number;
    skills: number;
    experience: number;
    projects: number;
    certifications: number;
    achievements: number;
    hackathons: number;
    activities: number;
    resumes?: number;
    media?: number;
  };
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  counts
}) => {
  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
    highlight?: boolean;
    group: string;
  }> = [
    // Core
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, group: 'Core' },
    { id: 'resume', label: 'Resume', icon: <FileText className="w-4 h-4 text-indigo-400" />, group: 'Core' },

    // Content Sections
    { id: 'profile', label: 'Hero & Profile', icon: <User className="w-4 h-4" />, group: 'Sections' },
    { id: 'about', label: 'About Me', icon: <Info className="w-4 h-4" />, group: 'Sections' },
    { id: 'education', label: 'Education', icon: <GraduationCap className="w-4 h-4" />, count: counts.education, group: 'Sections' },
    { id: 'skills', label: 'Skills & Tech', icon: <Cpu className="w-4 h-4" />, count: counts.skills, group: 'Sections' },
    { id: 'experience', label: 'Work Experience', icon: <Briefcase className="w-4 h-4" />, count: counts.experience, group: 'Sections' },
    { id: 'projects', label: 'Projects', icon: <FolderGit2 className="w-4 h-4" />, count: counts.projects, group: 'Sections' },
    { id: 'certifications', label: 'Certifications', icon: <Award className="w-4 h-4" />, count: counts.certifications, group: 'Sections' },
    { id: 'achievements', label: 'Achievements', icon: <Trophy className="w-4 h-4" />, count: counts.achievements, group: 'Sections' },
    { id: 'hackathons', label: 'Hackathons', icon: <Flame className="w-4 h-4" />, count: counts.hackathons, group: 'Sections' },
    { id: 'activities', label: 'Activities', icon: <Users2 className="w-4 h-4" />, count: counts.activities, group: 'Sections' },
    
    // Media & System
    { id: 'media', label: 'Media Library', icon: <ImageIcon className="w-4 h-4" />, count: counts.media, group: 'System' },
    { id: 'settings', label: 'Site Settings', icon: <Settings className="w-4 h-4" />, group: 'System' }
  ];

  const groups = ['Core', 'Sections', 'System'];

  return (
    <aside className="w-64 bg-zinc-950 border-r border-zinc-850 flex flex-col h-[calc(100vh-61px)] overflow-y-auto shrink-0 p-4 space-y-6">
      {groups.map((group) => {
        const itemsInGroup = navItems.filter((item) => item.group === group);
        return (
          <div key={group} className="space-y-1">
            <div className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-500 mb-2">
              {group}
            </div>
            {itemsInGroup.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/20'
                      : item.highlight
                        ? 'bg-purple-950/30 text-purple-300 border border-purple-800/40 hover:bg-purple-900/40'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={isActive ? 'text-white' : 'text-zinc-400'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.count !== undefined ? (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                        isActive ? 'bg-white/20 text-white' : 'bg-zinc-900 text-zinc-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  ) : item.highlight ? (
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                      AI
                    </span>
                  ) : (
                    <ChevronRight className={`w-3.5 h-3.5 opacity-40 ${isActive ? 'opacity-90 text-white' : ''}`} />
                  )}
                </button>
              );
            })}
          </div>
        );
      })}
    </aside>
  );
};
