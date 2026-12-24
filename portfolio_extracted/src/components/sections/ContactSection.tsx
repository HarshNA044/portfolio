import React, { useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2, AlertCircle, Phone, Sparkles, MessageSquare } from 'lucide-react';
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
    <section id="contact" className="py-[105px] bg-gradient-to-b from-slate-50 via-[#f8fafc] to-[#eef2f6] text-[var(--text-light)] relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1080px] mx-auto px-6 relative z-10">
        
        {/* Section Head with Gradient Tag */}
        <div className="mb-14 max-w-[640px]">
          <div className="inline-flex items-center gap-1.5 font-mono text-[12.5px] font-semibold mb-2.5 px-3 py-1 rounded-full bg-gradient-to-r from-blue-500/15 via-indigo-500/15 to-blue-500/15 text-blue-700 border border-blue-200/80 shadow-xs">
            <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
            <span>CONTACT</span>
          </div>
          <h2 className="font-display text-[34px] sm:text-[40px] font-bold tracking-tight text-slate-900">
            Let's build something together
          </h2>
          <p className="text-[15px] text-slate-600 mt-2">
            Interested in recruiting, technical collaboration, or exploring software engineering opportunities? Feel free to reach out.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-10 items-start">
          
          {/* Direct Contact Details */}
          <div className="space-y-6">
            
            <div className="p-7 sm:p-8 rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] space-y-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500" />

              <div>
                <h3 className="text-[19px] font-display font-bold text-slate-900 mb-1">
                  Direct Channels
                </h3>
                <p className="text-[14px] text-slate-600">
                  My inbox is always open. I'll get back to you promptly!
                </p>
              </div>

              <div className="space-y-3.5">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-blue-500/60 hover:bg-white flex items-center gap-4 transition-all group shadow-xs hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-md shadow-blue-500/25">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block font-medium">
                        Email Address
                      </span>
                      <span className="text-[14.5px] font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate block">
                        {profile.email}
                      </span>
                    </div>
                  </a>
                )}

                {profile.phone && (
                  <a
                    href={`tel:${profile.phone}`}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-500/60 hover:bg-white flex items-center gap-4 transition-all group shadow-xs hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-md shadow-emerald-500/25">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block font-medium">
                        Phone / WhatsApp
                      </span>
                      <span className="text-[14.5px] font-semibold text-slate-900 group-hover:text-emerald-700 transition-colors truncate block">
                        {profile.phone}
                      </span>
                    </div>
                  </a>
                )}

                {profile.location && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center gap-4 shadow-xs">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-500/25">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block font-medium">
                        Current Location
                      </span>
                      <span className="text-[14.5px] font-semibold text-slate-900 block">
                        {profile.location}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Status Note with colorful badge */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50/80 via-indigo-50/80 to-blue-50/80 border border-blue-200/70 flex items-center gap-3 text-[13.5px] text-blue-900 shadow-xs">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="font-medium">Available for software engineering roles, summer internships, and technical research.</span>
              </div>
            </div>

          </div>

          {/* Contact Message Form */}
          <div>
            <div className="p-7 sm:p-8 rounded-2xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-500" />

              <h3 className="text-[19px] font-display font-bold text-slate-900 mb-1">
                Send a message
              </h3>
              <p className="text-[14px] text-slate-600 mb-6">
                Fill in your details below and your note will be delivered straight to my dashboard.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-[12px] font-semibold text-slate-700 font-mono block mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Alex Johnson"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all shadow-xs"
                  />
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-slate-700 font-mono block mb-1.5">
                    Your Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g. alex@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all shadow-xs"
                  />
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-slate-700 font-mono block mb-1.5">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Hi there! I came across your portfolio and would love to chat about..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all resize-none shadow-xs"
                  />
                </div>

                {successMessage && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[13px] flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                    <span>{successMessage}</span>
                  </div>
                )}

                {errorMessage && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[13px] flex items-center gap-2 font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-6 rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white shadow-md shadow-blue-500/25 transition-all duration-200 hover:scale-[1.01]"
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
      </div>
    </section>
  );
};
