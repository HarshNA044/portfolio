import React from 'react';
import { ContactSettings, ContactSubmission } from '../../../types/portfolio';
import { Mail, MapPin, Calendar, Clock, MessageSquare, Trash2 } from 'lucide-react';

interface ContactTabProps {
  contactSettings: ContactSettings;
  submissions?: ContactSubmission[];
  onChange: (updatedSettings: ContactSettings) => void;
  onClearSubmissions?: () => void;
}

export const ContactTab: React.FC<ContactTabProps> = ({
  contactSettings,
  submissions = [],
  onChange,
  onClearSubmissions
}) => {
  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-white font-['Space_Grotesk']">
          Contact Configuration & Messages
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Configure inbound recruiter channels, Calendly meeting scheduler, and view recruiter messages.
        </p>
      </div>

      {/* Settings Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-200">Contact Channels & Scheduling</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
              Direct Contact Email *
            </label>
            <input
              type="email"
              value={contactSettings.email}
              onChange={(e) => onChange({ ...contactSettings, email: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
              Geographic Location
            </label>
            <input
              type="text"
              value={contactSettings.location || ''}
              onChange={(e) => onChange({ ...contactSettings, location: e.target.value })}
              placeholder="e.g. San Francisco Bay Area, CA"
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
              Calendly / Meeting Booking URL
            </label>
            <input
              type="url"
              value={contactSettings.calendlyUrl || ''}
              onChange={(e) => onChange({ ...contactSettings, calendlyUrl: e.target.value })}
              placeholder="https://calendly.com/username/15min"
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
              Guaranteed Response Time
            </label>
            <input
              type="text"
              value={contactSettings.responseTime || 'Usually within 24 hours'}
              onChange={(e) => onChange({ ...contactSettings, responseTime: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
              Inbound Pitch Note
            </label>
            <textarea
              rows={2}
              value={contactSettings.inboundNote || ''}
              onChange={(e) => onChange({ ...contactSettings, inboundNote: e.target.value })}
              placeholder="e.g. Currently interviewing for Summer 2025 SWE & Systems Research roles."
              className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Inbound Recruiter Messages */}
      <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-zinc-200">
              Recruiter & Collaborator Inbound Submissions ({submissions.length})
            </h3>
          </div>
          {submissions.length > 0 && onClearSubmissions && (
            <button
              type="button"
              onClick={onClearSubmissions}
              className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {submissions.length === 0 ? (
          <div className="p-8 rounded-2xl bg-zinc-950 border border-zinc-800/80 text-center">
            <p className="text-xs text-zinc-500 font-mono">
              No messages received yet. Inbound messages from the Contact section will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {submissions.map((msg) => (
              <div
                key={msg.id}
                className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{msg.name}</span>
                    <a
                      href={`mailto:${msg.email}`}
                      className="text-xs text-indigo-400 hover:underline font-mono"
                    >
                      {msg.email}
                    </a>
                  </div>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    {new Date(msg.timestamp).toLocaleString()}
                  </span>
                </div>
                {msg.subject && (
                  <div className="text-xs font-semibold text-zinc-300">
                    Subject: {msg.subject}
                  </div>
                )}
                <p className="text-xs text-zinc-400 whitespace-pre-wrap leading-relaxed">
                  {msg.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
