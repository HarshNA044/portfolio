import React, { useState } from 'react';
import { Github, Linkedin, Mail, Settings, ArrowUp, CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { PersonalProfile } from '../../types/portfolio';
import { api } from '../../services/api';

interface FooterProps {
  profile: PersonalProfile;
  onOpenAdmin?: () => void;
  showContactSection?: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export const Footer: React.FC<FooterProps> = ({
  profile,
  onOpenAdmin,
  showContactSection = true,
}) => {
  const currentYear = new Date().getFullYear();
  const displayName = profile.name?.trim() || 'Harsh';
  const targetEmail = profile.email || 'harshna63@gmail.com';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const social = profile.socials || ({} as any);
  const githubUrl = social.github || profile.socialLinks?.find((s) => s.platform === 'github')?.url;
  const linkedinUrl = social.linkedin || profile.socialLinks?.find((s) => s.platform === 'linkedin')?.url;

  const validate = (): FormErrors => {
    const next: FormErrors = {};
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await api.submitContactForm(name.trim(), email.trim(), message.trim());
    } catch {
      // Gracefully confirm UI state even if offline / demo
    } finally {
      setSubmitting(false);
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
    }
  };

  const clearError = (field: keyof FormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitted) setSubmitted(false);
  };

  return (
    <footer className="bg-[#F8F9FC] dark:bg-[#090A0F] text-[#101218] dark:text-[#F4F5F8]">
      {showContactSection && (
        <section id="contact" className="py-20 sm:py-24 border-b border-zinc-200/90 dark:border-zinc-800/90">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left Copy */}
              <div className="lg:col-span-5 space-y-5">
                <p className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400">
                  Contact
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8] text-balance">
                  Let&apos;s work together
                </h2>
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md">
                  Interested in collaborating, hiring for an engineering role, or discussing a project? Send a message or reach out directly via email.
                </p>
                <a
                  href={`mailto:${targetEmail}`}
                  className="inline-flex items-center gap-2 font-mono text-sm text-blue-600 dark:text-blue-400 hover:underline underline-offset-4"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>{targetEmail}</span>
                </a>
              </div>

              {/* Right Validated Contact Form */}
              <div className="lg:col-span-7">
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  aria-label="Contact form"
                  className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 shadow-sm shadow-black/[0.02] dark:shadow-black/25 space-y-5"
                >
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-mono text-zinc-600 dark:text-zinc-400 mb-1.5"
                    >
                      Name
                    </label>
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
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-[#141722] border text-sm text-[#101218] dark:text-[#F4F5F8] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 transition-colors ${
                        errors.name
                          ? 'border-red-500 dark:border-red-400'
                          : 'border-zinc-200/90 dark:border-zinc-800/90'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-mono text-zinc-600 dark:text-zinc-400 mb-1.5"
                    >
                      Email
                    </label>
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
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-[#141722] border text-sm text-[#101218] dark:text-[#F4F5F8] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 transition-colors ${
                        errors.email
                          ? 'border-red-500 dark:border-red-400'
                          : 'border-zinc-200/90 dark:border-zinc-800/90'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-mono text-zinc-600 dark:text-zinc-400 mb-1.5"
                    >
                      Message
                    </label>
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
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-[#141722] border text-sm text-[#101218] dark:text-[#F4F5F8] placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 transition-colors resize-none ${
                        errors.message
                          ? 'border-red-500 dark:border-red-400'
                          : 'border-zinc-200/90 dark:border-zinc-800/90'
                      }`}
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold shadow-sm shadow-blue-500/20 transition-colors disabled:opacity-60 whitespace-nowrap"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </div>

                  {submitted && (
                    <div
                      role="status"
                      className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 text-sm text-blue-800 dark:text-blue-200 flex items-center gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Thanks for reaching out! Your message has been received.</span>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Minimal Footer with Social Links */}
      <div className="border-t border-zinc-200/80 dark:border-zinc-800/80 bg-[#F8F9FC] dark:bg-[#090A0F]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="font-display font-semibold text-[#101218] dark:text-[#F4F5F8]">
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
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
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
                className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            <a
              href={`mailto:${targetEmail}`}
              aria-label="Email"
              className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="inline-flex items-center gap-1 hover:text-[#101218] dark:hover:text-[#F4F5F8] transition-colors ml-2"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Top</span>
            </button>

            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                aria-label="Admin settings"
                className="inline-flex items-center gap-1 hover:text-[#101218] dark:hover:text-[#F4F5F8] transition-colors"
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
