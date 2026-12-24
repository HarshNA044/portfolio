import React, { useCallback, useRef, useState } from 'react';
import {
  LayoutDashboard,
  User,
  FolderGit2,
  Cpu,
  Briefcase,
  FileText,
  Settings,
  Save,
  ExternalLink,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { PortfolioData } from '../../types/portfolio';
import { api } from '../../services/api';
import { AdminOverviewTab, StudioTabId } from './studio/AdminOverviewTab';
import { AdminProfileTab } from './studio/AdminProfileTab';
import { AdminProjectsTab } from './studio/AdminProjectsTab';
import { AdminSkillsTab } from './studio/AdminSkillsTab';
import { AdminTimelineTab } from './studio/AdminTimelineTab';
import { AdminResumeTab } from './studio/AdminResumeTab';
import { AdminSettingsTab } from './studio/AdminSettingsTab';
import { SaveStatusPill } from './studio/ui';

interface AdminDashboardProps {
  initialData: PortfolioData;
  onExit: () => void;
  onSaveSuccess: (updatedData: PortfolioData) => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
}

const NAV_ITEMS: Array<{
  id: StudioTabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Hero & Profile', icon: User },
  { id: 'projects', label: 'Projects & Posts', icon: FolderGit2 },
  { id: 'skills', label: 'Skills & Logos', icon: Cpu },
  { id: 'timeline', label: 'Timeline', icon: Briefcase },
  { id: 'resume', label: 'Resume & Import', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialData,
  onExit,
  onSaveSuccess,
  isDark = true,
  onToggleTheme,
}) => {
  const [data, setData] = useState<PortfolioData>(initialData);
  const [activeTab, setActiveTab] = useState<StudioTabId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<
    'idle' | 'dirty' | 'saving' | 'saved' | 'error'
  >('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | undefined>(
    initialData.settings?.lastPublishedAt
  );

  const dataRef = useRef<PortfolioData>(initialData);

  const persistNow = useCallback(
    async (payload: PortfolioData) => {
      setSaveStatus('saving');
      try {
        const res = await api.savePortfolio(payload);
        if (res.success) {
          const ts = res.lastPublishedAt || new Date().toISOString();
          setLastSavedAt(ts);
          setSaveStatus('saved');
          const synced: PortfolioData = {
            ...payload,
            settings: {
              ...payload.settings,
              lastPublishedAt: ts,
            },
          };
          dataRef.current = synced;
          setData(synced);
          onSaveSuccess(synced);
        } else {
          setSaveStatus('error');
        }
      } catch {
        setSaveStatus('error');
      }
    },
    [onSaveSuccess]
  );

  const handleUpdate = useCallback(
    (updater: (prev: PortfolioData) => PortfolioData) => {
      setData((prev) => {
        const next = updater(prev);
        dataRef.current = next;
        return next;
      });
      setSaveStatus('dirty');
    },
    []
  );

  const handleCommit = useCallback(
    async (nextData: PortfolioData) => {
      setData(nextData);
      dataRef.current = nextData;
      await persistNow(nextData);
    },
    [persistNow]
  );

  const handleManualSave = () => {
    persistNow(dataRef.current);
  };

  const handleLogout = () => {
    api.logout();
    onExit();
  };

  const selectTab = (tab: StudioTabId) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const brandName =
    data.settings?.portfolioName?.trim() || data.profile?.name?.trim() || 'Harsh';

  return (
    <div className="min-h-screen flex bg-[#F8F9FC] dark:bg-[#090A0F] text-[#101218] dark:text-[#F4F5F8] transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 border-r border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#0D0F16] sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-zinc-200/80 dark:border-zinc-800/80 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white font-display font-bold text-sm shrink-0">
            {brandName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="font-display text-[15px] font-bold tracking-tight truncate">
              {brandName}
            </div>
            <div className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
              Studio Admin
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-[#141722] hover:text-[#101218] dark:hover:text-[#F4F5F8]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-1">
          <button
            type="button"
            onClick={onExit}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-[#141722] hover:text-[#101218] dark:hover:text-white transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>View Portfolio</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-white dark:bg-[#0D0F16] border-r border-zinc-200/90 dark:border-zinc-800/90 flex flex-col z-10">
            <div className="h-16 px-5 border-b border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between">
              <span className="font-display text-[15px] font-bold">
                {brandName} · Studio
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-xl text-zinc-500 hover:text-[#101218] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-[#141722]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-1">
              <button
                type="button"
                onClick={onExit}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-[#141722] cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View Portfolio</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-zinc-200/90 dark:border-zinc-800/90 bg-white/85 dark:bg-[#090A0F]/85 backdrop-blur-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 text-zinc-600 dark:text-zinc-300 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono text-[12px] text-zinc-500 hidden sm:inline">
                studio /
              </span>
              <span className="font-display text-[15px] font-semibold truncate">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <SaveStatusPill status={saveStatus} lastSavedAt={lastSavedAt} />

            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle theme"
                className="w-9 h-9 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-50/70 dark:bg-[#141722] flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:border-blue-500/60 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            <button
              type="button"
              onClick={handleManualSave}
              disabled={saveStatus === 'saving'}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save</span>
            </button>
          </div>
        </header>

        {/* Active Tab Workspace */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <AdminOverviewTab data={data} onNavigate={selectTab} onExit={onExit} />
          )}
          {activeTab === 'profile' && (
            <AdminProfileTab data={data} onChange={handleUpdate} />
          )}
          {activeTab === 'projects' && (
            <AdminProjectsTab data={data} onChange={handleUpdate} />
          )}
          {activeTab === 'skills' && (
            <AdminSkillsTab data={data} onChange={handleUpdate} />
          )}
          {activeTab === 'timeline' && (
            <AdminTimelineTab data={data} onChange={handleUpdate} />
          )}
          {activeTab === 'resume' && (
            <AdminResumeTab
              data={data}
              onChange={handleUpdate}
              onCommit={handleCommit}
            />
          )}
          {activeTab === 'settings' && (
            <AdminSettingsTab
              data={data}
              onChange={handleUpdate}
              onCommit={handleCommit}
            />
          )}
        </main>
      </div>
    </div>
  );
};
