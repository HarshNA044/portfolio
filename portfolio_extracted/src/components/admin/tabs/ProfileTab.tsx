import React from 'react';
import { PersonalProfile, SocialLink } from '../../../types/portfolio';
import { MediaUploader } from '../../common/MediaUploader';
import { Plus, Trash2, Globe, Github, Linkedin, Mail, Code2 } from 'lucide-react';

interface ProfileTabProps {
  profile: PersonalProfile;
  onChange: (updatedProfile: PersonalProfile) => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ profile, onChange }) => {
  const handleSocialAdd = () => {
    const newLink: SocialLink = {
      id: `soc-${Date.now()}`,
      platform: 'github',
      url: 'https://github.com/',
      label: 'GitHub'
    };
    onChange({
      ...profile,
      socialLinks: [...profile.socialLinks, newLink]
    });
  };

  const handleSocialRemove = (id: string) => {
    onChange({
      ...profile,
      socialLinks: profile.socialLinks.filter((s) => s.id !== id)
    });
  };

  const handleSocialUpdate = (id: string, updates: Partial<SocialLink>) => {
    onChange({
      ...profile,
      socialLinks: profile.socialLinks.map((s) => (s.id === id ? { ...s, ...updates } : s))
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-white font-['Space_Grotesk']">
          Hero & Personal Profile
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Manage your identity, developer headline, availability badge, profile photo, and social links.
        </p>
      </div>

      {/* Avatar Image Uploader */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-200">Profile Photo</h3>
        <MediaUploader
          label="Developer Avatar / Photo"
          category="avatar"
          currentUrl={profile.avatarUrl}
          onUploaded={(url) => onChange({ ...profile, avatarUrl: url })}
          onRemove={() => onChange({ ...profile, avatarUrl: '' })}
          helperText="Recommended: square or 4:5 portrait (PNG, JPG, WebP)"
        />
      </div>

      {/* Basic Details Form */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-200">Basic Information</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => onChange({ ...profile, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1.5">
              Professional Title
            </label>
            <input
              type="text"
              value={profile.title}
              onChange={(e) => onChange({ ...profile, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1.5">
            Headline (Displayed under your name in Hero)
          </label>
          <input
            type="text"
            value={profile.headline}
            onChange={(e) => onChange({ ...profile, headline: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1.5">
            Hero Short Intro
          </label>
          <textarea
            rows={3}
            value={profile.shortIntro}
            onChange={(e) => onChange({ ...profile, shortIntro: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1.5">
              Base Location
            </label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => onChange({ ...profile, location: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => onChange({ ...profile, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Availability Toggle */}
        <div className="pt-2 flex items-center justify-between p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
          <div>
            <div className="text-xs font-semibold text-zinc-200">Available for Summer 2025 Roles</div>
            <div className="text-[11px] text-zinc-500">Shows green indicator pill on hero banner</div>
          </div>
          <button
            type="button"
            onClick={() => onChange({ ...profile, availableForHire: !profile.availableForHire })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
              profile.availableForHire ? 'bg-indigo-600' : 'bg-zinc-800'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                profile.availableForHire ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Social Profiles */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-200">Engineering Social Profiles</h3>
          <button
            type="button"
            onClick={handleSocialAdd}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Profile</span>
          </button>
        </div>

        <div className="space-y-3">
          {profile.socialLinks.map((soc) => (
            <div
              key={soc.id}
              className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row items-center gap-3"
            >
              <select
                value={soc.platform}
                onChange={(e) => handleSocialUpdate(soc.id, { platform: e.target.value as any })}
                className="w-full sm:w-36 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 focus:outline-none"
              >
                <option value="github">GitHub</option>
                <option value="linkedin">LinkedIn</option>
                <option value="email">Email</option>
                <option value="leetcode">LeetCode</option>
                <option value="twitter">X / Twitter</option>
                <option value="codeforces">Codeforces</option>
                <option value="website">Website</option>
                <option value="kaggle">Kaggle</option>
              </select>

              <input
                type="text"
                placeholder="Label"
                value={soc.label}
                onChange={(e) => handleSocialUpdate(soc.id, { label: e.target.value })}
                className="w-full sm:w-32 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 focus:outline-none"
              />

              <input
                type="url"
                placeholder="https://..."
                value={soc.url}
                onChange={(e) => handleSocialUpdate(soc.id, { url: e.target.value })}
                className="w-full flex-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 focus:outline-none"
              />

              <button
                type="button"
                onClick={() => handleSocialRemove(soc.id)}
                className="p-2 rounded-xl text-rose-400 hover:text-rose-200 hover:bg-rose-950/40 transition-colors"
                title="Remove"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
