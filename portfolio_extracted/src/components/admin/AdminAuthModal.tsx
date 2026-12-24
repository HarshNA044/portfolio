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
  onAuthenticated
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[var(--ink-2)] border border-[var(--line-dark)] rounded-[18px] p-7 sm:p-9 w-full max-w-[400px] text-white shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)]">
        
        {/* Header with icon */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[rgba(37,99,235,0.15)] border border-[rgba(37,99,235,0.3)] text-[var(--primary)] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-[20px] font-bold text-white leading-tight">
              Admin Portal
            </h2>
            <span className="text-[12px] font-mono text-[var(--text-dark-mute)]">
              Portfolio Content Manager
            </span>
          </div>
        </div>

        <p className="text-[var(--text-dark-mute)] text-[13.5px] mt-2 mb-6 leading-relaxed">
          Sign in to customize projects, update your bio, upload resumes, and review contact messages.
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
              className="w-full pl-4 pr-11 py-3 rounded-xl border border-[var(--line-dark)] bg-[var(--ink-3)] text-white text-[14px] placeholder:text-slate-500 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-all"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-[var(--primary)] text-white font-semibold text-[14px] hover:bg-blue-600 active:scale-[0.99] cursor-pointer disabled:opacity-60 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Verifying...</span>
              </span>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>Log In</span>
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[12.5px] mt-3 flex items-center gap-2">
            <span>{error}</span>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-[rgba(255,255,255,0.06)] flex items-center justify-between text-[12px] text-[var(--text-dark-mute)]">
          <span>Default: <code className="font-mono text-slate-300">admin123</code></span>
          <button
            type="button"
            onClick={handleQuickFill}
            className="text-[var(--primary)] hover:underline cursor-pointer font-medium"
          >
            Auto-fill
          </button>
        </div>

        <button
          onClick={onClose}
          className="mt-4 w-full text-center text-[12.5px] text-[var(--text-dark-mute)] hover:text-white transition-colors flex items-center justify-center gap-1.5 py-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to portfolio</span>
        </button>
      </div>
    </div>
  );
};

