import React from 'react';
import { Shield, Eye, Save, LogOut, CheckCircle2, AlertTriangle, Menu, Sparkles } from 'lucide-react';

interface AdminHeaderProps {
  hasChanges: boolean;
  isSaving: boolean;
  onSave: () => void;
  onViewPortfolio: () => void;
  onLogout: () => void;
  onToggleSidebar?: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  hasChanges,
  isSaving,
  onSave,
  onViewPortfolio,
  onLogout,
  onToggleSidebar
}) => {
  return (
    <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
      {/* Left: Brand & Status */}
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white font-['Space_Grotesk']">
                Portfolio CMS
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                v2.5
              </span>
            </div>
          </div>
        </div>

        {/* Changes Indicator */}
        <div className="hidden md:flex items-center gap-2 ml-4 pl-4 border-l border-zinc-800">
          {hasChanges ? (
            <span className="flex items-center gap-1.5 text-xs text-amber-400 font-mono bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Unsaved Changes</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>All Saved</span>
            </span>
          )}
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2.5">
        {/* View Portfolio Button */}
        <button
          onClick={onViewPortfolio}
          className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Eye className="w-4 h-4 text-indigo-400" />
          <span>View portfolio</span>
        </button>

        {/* Save Changes Button */}
        <button
          onClick={onSave}
          disabled={isSaving}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-lg transition-all cursor-pointer ${
            hasChanges
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 hover:scale-[1.02]'
              : 'bg-zinc-800 hover:bg-zinc-750 text-zinc-200'
          }`}
        >
          {isSaving ? (
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Saving...</span>
            </span>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save changes</span>
            </>
          )}
        </button>

        {/* Sign Out */}
        <button
          onClick={onLogout}
          className="p-2 rounded-xl bg-zinc-900 hover:bg-rose-950/40 border border-zinc-800 hover:border-rose-900/50 text-zinc-400 hover:text-rose-300 transition-colors cursor-pointer"
          title="Sign Out of Admin"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
