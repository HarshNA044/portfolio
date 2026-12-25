import React, { useState } from 'react';
import { Github, Linkedin, Mail, Settings, ArrowUp, Check, Send, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

const EASE_OUT = [0.22, 1, 0.36, 1];

export const Footer = ({ profile, onOpenAdmin, showContactSection = true }) => {
    const currentYear = new Date().getFullYear();
    const displayName = profile.name?.trim() || 'Harsh';
    const targetEmail = profile.email || 'harshna63@gmail.com';
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const social = profile.socials || {};
    const githubUrl = social.github || profile.socialLinks?.find((s) => s.platform === 'github')?.url;
    const linkedinUrl = social.linkedin || profile.socialLinks?.find((s) => s.platform === 'linkedin')?.url;

    const validate = () => {
        const next = {};
        if (!name.trim() || name.trim().length < 2) {
            next.name = 'Please enter your name (at least 2 characters).';
        }
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim() || !emailPattern.test(email.trim())) {
            next.email = 'Please enter a valid email address.';
        }
        if (!message.trim() || message.trim().length < 10) {
            next.message = 'Please write a short message (at least 10 characters).';
        }
        return next;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const validationErrors = validate();
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0)
            return;
        setSubmitting(true);
        const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`);
        const body = encodeURIComponent(`${message.trim()}\n\n—\n${name.trim()}\n${email.trim()}`);
        const mailtoUrl = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
        const link = document.createElement('a');
        link.href = mailtoUrl;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setSubmitting(false);
        setSubmitted(true);
        setName('');
        setEmail('');
        setMessage('');
    };

    const clearError = (field) => {
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
        if (submitted)
            setSubmitted(false);
    };

    return (
        <footer className="bg-[#FAFAFA] dark:bg-[#0A0A0B] text-[#111113] dark:text-[#F4F4F5]">
            {showContactSection && (
                <section id="contact" className="py-10 sm:py-14">
                    <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                            {/* Left Copy */}
                            <div className="lg:col-span-5 space-y-5">
                                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5]">
                                    Let&apos;s work together
                                </h2>
                                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md">
                                    Interested in collaborating, hiring for an engineering role, or discussing a project? Send a message or reach out directly via email.
                                </p>
                                <a
                                    href={`mailto:${targetEmail}`}
                                    className="inline-flex items-center gap-2 font-mono text-sm text-[#111113] dark:text-[#F4F4F5] hover:underline underline-offset-4"
                                >
                                    <Mail className="w-4 h-4" aria-hidden="true" />
                                    <span>{targetEmail}</span>
                                </a>
                            </div>

                            {/* Right Unboxed Contact Form with animated focus borders */}
                            <div className="lg:col-span-7">
                                <form
                                    onSubmit={handleSubmit}
                                    noValidate
                                    aria-label="Contact form"
                                    className="space-y-6"
                                >
                                    <div>
                                        <label
                                            htmlFor="contact-name"
                                            className="block text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5"
                                        >
                                            Name
                                        </label>
                                        <div className="field-wrap" data-invalid={errors.name ? 'true' : 'false'}>
                                            <input
                                                id="contact-name"
                                                type="text"
                                                value={name}
                                                onChange={(e) => {
                                                    setName(e.target.value);
                                                    clearError('name');
                                                }}
                                                aria-invalid={Boolean(errors.name)}
                                                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                                                placeholder="Your name"
                                                className="w-full py-2.5 bg-transparent border-b border-zinc-300 dark:border-zinc-700 text-sm text-[#111113] dark:text-[#F4F4F5] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none rounded-none"
                                            />
                                        </div>
                                        {errors.name && (
                                            <p id="contact-name-error" className="mt-2 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
                                                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                <span>{errors.name}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="contact-email"
                                            className="block text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5"
                                        >
                                            Email
                                        </label>
                                        <div className="field-wrap" data-invalid={errors.email ? 'true' : 'false'}>
                                            <input
                                                id="contact-email"
                                                type="email"
                                                value={email}
                                                onChange={(e) => {
                                                    setEmail(e.target.value);
                                                    clearError('email');
                                                }}
                                                aria-invalid={Boolean(errors.email)}
                                                aria-describedby={errors.email ? 'contact-email-error' : undefined}
                                                placeholder="you@example.com"
                                                className="w-full py-2.5 bg-transparent border-b border-zinc-300 dark:border-zinc-700 text-sm text-[#111113] dark:text-[#F4F4F5] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none rounded-none"
                                            />
                                        </div>
                                        {errors.email && (
                                            <p id="contact-email-error" className="mt-2 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
                                                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                <span>{errors.email}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="contact-message"
                                            className="block text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5"
                                        >
                                            Message
                                        </label>
                                        <div className="field-wrap" data-invalid={errors.message ? 'true' : 'false'}>
                                            <textarea
                                                id="contact-message"
                                                rows={4}
                                                value={message}
                                                onChange={(e) => {
                                                    setMessage(e.target.value);
                                                    clearError('message');
                                                }}
                                                aria-invalid={Boolean(errors.message)}
                                                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                                                placeholder="Tell me about your project or opportunity..."
                                                className="w-full py-2.5 bg-transparent border-b border-zinc-300 dark:border-zinc-700 text-sm text-[#111113] dark:text-[#F4F4F5] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none resize-none rounded-none"
                                            />
                                        </div>
                                        {errors.message && (
                                            <p id="contact-message-error" className="mt-2 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
                                                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                <span>{errors.message}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div className="pt-2 flex flex-wrap items-center gap-4">
                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className={`inline-flex items-center justify-center gap-2 min-w-[148px] px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-200 disabled:opacity-60 whitespace-nowrap ${
                                                submitted
                                                    ? 'bg-emerald-600 text-white'
                                                    : 'bg-[#111113] hover:bg-blue-600 dark:bg-[#F4F4F5] dark:hover:bg-blue-500 text-white dark:text-[#0A0A0B] dark:hover:text-white'
                                            }`}
                                        >
                                            <AnimatePresence mode="wait" initial={false}>
                                                {submitted ? (
                                                    <motion.span
                                                        key="sent"
                                                        initial={{ opacity: 0, y: 4 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -4 }}
                                                        transition={{ duration: 0.2, ease: EASE_OUT }}
                                                        className="inline-flex items-center gap-2"
                                                    >
                                                        <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                                                        <span>Sent</span>
                                                    </motion.span>
                                                ) : (
                                                    <motion.span
                                                        key="send"
                                                        initial={{ opacity: 0, y: 4 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        exit={{ opacity: 0, y: -4 }}
                                                        transition={{ duration: 0.2, ease: EASE_OUT }}
                                                        className="inline-flex items-center gap-2"
                                                    >
                                                        <Send className="w-4 h-4" aria-hidden="true" />
                                                        <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                                                    </motion.span>
                                                )}
                                            </AnimatePresence>
                                        </button>

                                        {submitted && (
                                            <span role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
                                                Opening your email app — if it doesn&apos;t open, email me directly.
                                            </span>
                                        )}
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Minimal Footer */}
            <div className="bg-[#FAFAFA] dark:bg-[#0A0A0B]">
                <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                    <div className="flex items-center gap-2">
                        <span className="font-display font-semibold text-[#111113] dark:text-[#F4F4F5]">
                            {displayName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>© {currentYear}</span>
                    </div>

                    <div className="flex items-center gap-4">
                        {githubUrl && (
                            <a
                                href={githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="GitHub"
                                className="hover:text-[#111113] dark:hover:text-[#F4F4F5] transition-colors"
                            >
                                <Github className="w-4 h-4" />
                            </a>
                        )}
                        {linkedinUrl && (
                            <a
                                href={linkedinUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="LinkedIn"
                                className="hover:text-[#111113] dark:hover:text-[#F4F4F5] transition-colors"
                            >
                                <Linkedin className="w-4 h-4" />
                            </a>
                        )}
                        <a
                            href={`mailto:${targetEmail}`}
                            aria-label="Email"
                            className="hover:text-[#111113] dark:hover:text-[#F4F4F5] transition-colors"
                        >
                            <Mail className="w-4 h-4" />
                        </a>

                        <button
                            type="button"
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            aria-label="Back to top"
                            className="inline-flex items-center gap-1 hover:text-[#111113] dark:hover:text-[#F4F4F5] transition-colors ml-2"
                        >
                            <ArrowUp className="w-3.5 h-3.5" />
                            <span>Top</span>
                        </button>

                        {onOpenAdmin && (
                            <button
                                type="button"
                                onClick={onOpenAdmin}
                                aria-label="Admin settings"
                                className="inline-flex items-center gap-1 hover:text-[#111113] dark:hover:text-[#F4F4F5] transition-colors"
                            >
                                <Settings className="w-3.5 h-3.5" />
                                <span>Admin</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </footer>
    );
};
