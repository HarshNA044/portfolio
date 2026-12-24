import React, { useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2, AlertCircle, Phone, MessageSquare } from 'lucide-react';
import { PersonalProfile } from '../../types/portfolio';
import { api } from '../../services/api';

interface ContactSectionProps {
  profile: PersonalProfile;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ profile }) => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('Please fill out all fields before sending.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await api.submitContactForm(formData.name, formData.email, formData.message);
      if (res.success) {
        setSuccessMessage(res.message || 'Thank you! Your message was sent successfully.');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setErrorMessage(res.error || 'Failed to send message.');
      }
    } catch {
      setErrorMessage('Network error submitting contact request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-[#F6F7F9] text-[#0F172A] scroll-mt-20">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="mb-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold mb-2.5 text-[#2563EB]">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Get in touch</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] leading-tight">
            Let&apos;s build something together
          </h2>
          <p className="text-base text-[#475569] mt-2 leading-relaxed">
            Interested in software engineering roles, technical collaboration, or exploring opportunities? Feel free to reach out.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-8 items-start">
          <div className="p-7 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-6">
            <div>
              <h3 className="text-lg font-display font-bold text-[#0F172A] mb-1">
                Direct Channels
              </h3>
              <p className="text-sm text-[#475569]">
                Feel free to send a message or reach out via email.
              </p>
            </div>

            <div className="space-y-3">
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="p-3.5 rounded-xl bg-[#F6F7F9] border border-slate-200 hover:border-[#2563EB] flex items-center gap-4 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] text-[#2563EB] border border-blue-200 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#64748B] block font-semibold">
                      Email Address
                    </span>
                    <span className="text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors truncate block">
                      {profile.email}
                    </span>
                  </div>
                </a>
              )}

              {profile.phone && (
                <a
                  href={`tel:${profile.phone}`}
                  className="p-3.5 rounded-xl bg-[#F6F7F9] border border-slate-200 hover:border-[#2563EB] flex items-center gap-4 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] text-[#2563EB] border border-blue-200 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#64748B] block font-semibold">
                      Phone / WhatsApp
                    </span>
                    <span className="text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors truncate block">
                      {profile.phone}
                    </span>
                  </div>
                </a>
              )}

              {profile.location && (
                <div className="p-3.5 rounded-xl bg-[#F6F7F9] border border-slate-200 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] text-[#2563EB] border border-blue-200 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#64748B] block font-semibold">
                      Current Location
                    </span>
                    <span className="text-sm font-semibold text-[#0F172A] block">
                      {profile.location}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="p-7 sm:p-8 rounded-2xl bg-white border border-slate-200">
            <h3 className="text-lg font-display font-bold text-[#0F172A] mb-1">
              Send a message
            </h3>
            <p className="text-sm text-[#475569] mb-6">
              Fill in your details below and your note will be sent directly to my inbox.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#0F172A] block mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Alex Johnson"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F6F7F9] border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#0F172A] block mb-1.5">
                  Your Email Address
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. alex@example.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F6F7F9] border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#0F172A] block mb-1.5">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Hi Harsh! I came across your portfolio and would love to connect about..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F6F7F9] border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors resize-none"
                />
              </div>

              {successMessage && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-6 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Sending message...</span>
                  </span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
