import React, { useState } from 'react';
import { KeyRound, Eye, EyeOff, ShieldCheck, ArrowLeft } from 'lucide-react';
import { api } from '../../services/api';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  onAuthenticated,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsLoading(true);
    setError(null);

    const result = await api.login(password);
    setIsLoading(false);

    if (result.success) {
      setPassword('');
      onAuthenticated();
    } else {
      setError(result.error || 'Incorrect password. Try again.');
    }
  };

  const handleQuickFill = () => {
    setPassword('admin123');
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-zinc-950/75 backdrop-blur-md">
      <div className="bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 rounded-2xl p-7 sm:p-8 w-full max-w-[400px] text-[#101218] dark:text-[#F4F5F8] shadow-2xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/25 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold leading-tight">
              Studio Admin
            </h2>
            <span className="text-[11.5px] font-mono text-zinc-500 dark:text-zinc-400">
              Portfolio Content Manager
            </span>
          </div>
        </div>

        <p className="text-zinc-600 dark:text-zinc-400 text-[13.5px] mt-2.5 mb-6 leading-relaxed">
          Sign in to edit your Hero card, project case studies, skills, timeline, resume PDF, and site settings.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Enter admin password..."
              className="w-full pl-4 pr-11 py-3 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-50/70 dark:bg-[#141722] text-[#101218] dark:text-[#F4F5F8] text-sm placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-colors"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-3 flex items-center text-zinc-400 hover:text-[#101218] dark:hover:text-white p-1 cursor-pointer"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm cursor-pointer disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Verifying...</span>
              </span>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>Unlock Studio</span>
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs mt-3">
            {error}
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500">
          <span>
            Default:{' '}
            <code className="font-mono text-[#101218] dark:text-[#F4F5F8]">admin123</code>
          </span>
          <button
            type="button"
            onClick={handleQuickFill}
            className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer font-medium"
          >
            Auto-fill
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full text-center text-xs text-zinc-500 hover:text-[#101218] dark:hover:text-white transition-colors flex items-center justify-center gap-1.5 py-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to portfolio</span>
        </button>
      </div>
    </div>
  );
};
