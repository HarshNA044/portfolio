import React, { useEffect, useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { Lock, ArrowLeft, Loader2, AlertCircle, Sun, Moon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { auth, googleProvider } from '../../firebase';
import { checkAdminStatus } from '../../services/firebaseStore';

const EASE_OUT = [0.22, 1, 0.36, 1];

const GoogleMark = () => (
    <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
    </svg>
);

function mapSignInError(err) {
    switch (err?.code) {
        case 'auth/popup-closed-by-user':
        case 'auth/cancelled-popup-request':
            return 'Sign-in was canceled before completion.';
        case 'auth/popup-blocked':
            return 'Your browser blocked the sign-in popup. Allow popups for this site and try again.';
        case 'auth/network-request-failed':
            return 'Network error while connecting to Google. Check your connection and try again.';
        case 'auth/too-many-requests':
            return 'Too many sign-in attempts. Please wait a moment and try again.';
        case 'auth/user-disabled':
            return 'This account has been disabled.';
        default:
            return 'Could not complete sign-in. Please try again.';
    }
}

export const AdminAuthModal = ({
    isOpen,
    onClose,
    onAuthenticated,
    portfolioName = 'Portfolio',
    isDark = true,
    onToggleTheme,
}) => {
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setError(null);
            setIsLoading(false);
            return;
        }

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !isLoading) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, isLoading, onClose]);

    const handleGoogleSignIn = async () => {
        if (!auth || !googleProvider) {
            setError('Sign-in is unavailable because Firebase environment variables are not configured on this deployment.');
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const cred = await signInWithPopup(auth, googleProvider);
            const allowed = await checkAdminStatus(cred.user);
            if (!allowed) {
                await signOut(auth);
                setError('This account does not have administrator access. Please sign in with an authorized account.');
                return;
            }
            onAuthenticated(cred.user);
        }
        catch (err) {
            setError(mapSignInError(err));
        }
        finally {
            setIsLoading(false);
        }
    };

    const displayName = portfolioName?.trim() || 'Portfolio';
    const currentYear = new Date().getFullYear();

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="admin-signin-page"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="admin-signin-heading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="fixed inset-0 z-50 flex flex-col bg-[#FAFAFA] dark:bg-[#0A0A0B] text-[#111113] dark:text-[#F4F4F5] overflow-y-auto"
                >
                    {/* Subtle architectural grid backdrop */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none fixed inset-0 studio-grid opacity-70"
                        style={{
                            maskImage: 'radial-gradient(ellipse 65% 55% at 50% 45%, #000 0%, transparent 100%)',
                            WebkitMaskImage: 'radial-gradient(ellipse 65% 55% at 50% 45%, #000 0%, transparent 100%)',
                        }}
                    />

                    {/* Top Bar */}
                    <header className="relative z-10 shrink-0 border-b border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA]/90 dark:bg-[#0A0A0B]/90 backdrop-blur-sm">
                        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
                            <button
                                type="button"
                                onClick={onClose}
                                className="font-display text-lg font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5] hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors whitespace-nowrap shrink-0"
                            >
                                {displayName}
                            </button>

                            <div className="flex items-center gap-3 shrink-0">
                                {onToggleTheme && (
                                    <button
                                        type="button"
                                        onClick={onToggleTheme}
                                        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                                        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                                        className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121215] text-zinc-700 dark:text-zinc-300 hover:text-[#111113] dark:hover:text-[#F4F4F5] hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors shrink-0"
                                    >
                                        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-[#111113] dark:hover:text-[#F4F4F5] transition-colors whitespace-nowrap shrink-0"
                                >
                                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                                    <span>Back to portfolio</span>
                                </button>
                            </div>
                        </div>
                    </header>

                    {/* Centered Sign-In Surface */}
                    <main className="relative z-10 flex-1 flex items-center justify-center px-5 py-12 sm:py-16">
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 8 }}
                            transition={{ duration: 0.24, ease: EASE_OUT }}
                            className="w-full max-w-[420px] bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 rounded-xl p-8 sm:p-10"
                        >
                            <div className="w-10 h-10 rounded-lg bg-[#111113] dark:bg-[#F4F4F5] text-white dark:text-[#0A0A0B] flex items-center justify-center mb-6">
                                <Lock className="w-4 h-4" aria-hidden="true" />
                            </div>

                            <h1
                                id="admin-signin-heading"
                                className="font-display text-2xl font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5]"
                                style={{ textWrap: 'balance' }}
                            >
                                Admin sign in
                            </h1>

                            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                Sign in to manage projects, resume details, timeline entries, and site settings.
                            </p>

                            <div className="mt-7">
                                <button
                                    type="button"
                                    onClick={handleGoogleSignIn}
                                    disabled={isLoading}
                                    className="w-full h-11 px-5 rounded-lg bg-white hover:bg-zinc-50 active:bg-zinc-100 text-[#111113] border border-zinc-300 dark:bg-[#18181B] dark:hover:bg-[#222226] dark:active:bg-[#27272A] dark:text-[#F4F4F5] dark:border-zinc-700 font-medium text-sm transition-colors flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                                            <span>Signing in...</span>
                                        </>
                                    ) : (
                                        <>
                                            <GoogleMark />
                                            <span>Continue with Google</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            {error && (
                                <div
                                    role="alert"
                                    className="mt-4 flex items-start gap-2.5 px-3.5 py-3 rounded-lg bg-red-50 dark:bg-red-950/35 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-[13px] leading-snug"
                                >
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                                    <span>{error}</span>
                                </div>
                            )}

                            <div className="mt-8 pt-5 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                                <span>Protected by Google Sign-In</span>
                                <span aria-hidden="true">·</span>
                                <span>Authorized access only</span>
                            </div>
                        </motion.div>
                    </main>

                    {/* Minimal Footer */}
                    <footer className="relative z-10 shrink-0 py-5 px-5 sm:px-8">
                        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                            <span>© {currentYear} {displayName}</span>
                            <span>Administrator portal</span>
                        </div>
                    </footer>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
