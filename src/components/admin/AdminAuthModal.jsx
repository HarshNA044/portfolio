import React, { useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { ShieldCheck, ArrowLeft, Loader2 } from 'lucide-react';
import { auth, googleProvider, ADMIN_EMAIL } from '../../firebase';
import { checkAdminStatus } from '../../services/firebaseStore';

export const AdminAuthModal = ({ isOpen, onClose, onAuthenticated }) => {
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen)
        return null;

    const handleGoogleSignIn = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const cred = await signInWithPopup(auth, googleProvider);
            const allowed = await checkAdminStatus(cred.user);
            if (!allowed) {
                await signOut(auth);
                setError(`Access denied. Sign in with the authorized admin account (${ADMIN_EMAIL}).`);
                return;
            }
            onAuthenticated(cred.user);
        }
        catch (err) {
            if (err?.code === 'auth/popup-closed-by-user') {
                setError('Sign-in popup was closed before completing.');
            }
            else if (err?.code === 'auth/popup-blocked') {
                setError('Popup was blocked by your browser. Please allow popups for this site and try again.');
            }
            else {
                setError(err?.message || 'Google sign-in failed. Please try again.');
            }
        }
        finally {
            setIsLoading(false);
        }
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
                            Firebase Cloud Sync
                        </span>
                    </div>
                </div>

                <p className="text-zinc-600 dark:text-zinc-400 text-[13.5px] mt-2.5 mb-6 leading-relaxed">
                    Sign in with Google to edit your Hero card, projects, skills, timeline, resume PDF, and publish changes live to all devices via Firebase.
                </p>

                <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={isLoading}
                    className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm cursor-pointer disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Signing in...</span>
                        </>
                    ) : (
                        <>
                            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                                <path fill="currentColor" d="M21.35 11.1h-9.18v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z" />
                            </svg>
                            <span>Continue with Google</span>
                        </>
                    )}
                </button>

                {error && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs mt-3">
                        {error}
                    </div>
                )}

                <div className="mt-5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 text-[11.5px] font-mono text-zinc-500 text-center">
                    Authorized admin: <span className="text-[#101218] dark:text-[#F4F5F8]">{ADMIN_EMAIL}</span>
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
