import React from 'react';
import { Github, Linkedin, Mail, Globe, Twitter } from 'lucide-react';
import { PersonalProfile, PortfolioData } from '../../../types/portfolio';
import { SectionCard, Field, TextInput, TextArea, Toggle, TabHeader } from './ui';

interface AdminProfileTabProps {
  data: PortfolioData;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
}

export const AdminProfileTab: React.FC<AdminProfileTabProps> = ({ data, onChange }) => {
  const profile = data.profile;

  const updateProfile = (patch: Partial<PersonalProfile>) => {
    onChange((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  };

  const updateSocial = (
    platform: 'github' | 'linkedin' | 'twitter' | 'website',
    url: string
  ) => {
    onChange((prev) => {
      const nextSocials = { ...(prev.profile.socials || {}), [platform]: url };
      const existingLinks = Array.isArray(prev.profile.socialLinks)
        ? [...prev.profile.socialLinks]
        : [];
      const idx = existingLinks.findIndex((s) => s.platform === platform);
      if (url.trim()) {
        if (idx >= 0) {
          existingLinks[idx] = { ...existingLinks[idx], url };
        } else {
          existingLinks.push({
            id: `soc-${platform}`,
            platform,
            label: platform.charAt(0).toUpperCase() + platform.slice(1),
            url,
          });
        }
      } else if (idx >= 0) {
        existingLinks.splice(idx, 1);
      }

      // Auto-extract GitHub username if empty when pasting GitHub URL
      let githubUsername = prev.profile.githubUsername;
      if (platform === 'github' && url.includes('github.com/')) {
        const match = url.match(/github\.com\/([^/?#]+)/i);
        if (match?.[1]) githubUsername = match[1];
      }

      return {
        ...prev,
        profile: {
          ...prev.profile,
          githubUsername,
          socials: nextSocials,
          socialLinks: existingLinks,
        },
      };
    });
  };

  const getSocialUrl = (platform: 'github' | 'linkedin' | 'twitter' | 'website') =>
    profile.socials?.[platform] ||
    profile.socialLinks?.find((s) => s.platform === platform)?.url ||
    '';

  const focusList = (profile.focus || 'AI Systems, Full-Stack Web')
    .split(/[,·&]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const previewHandle =
    profile.githubUsername?.trim() ||
    getSocialUrl('github').match(/github\.com\/([^/?#]+)/i)?.[1] ||
    'harshna044';

  return (
    <div className="space-y-6">
      <TabHeader
        kicker="Identity & Hero"
        title="Profile & Code Window"
        description="Update the Hero headline, role kicker, interactive profile.ts editor card, About bio, and contact links."
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Form Column */}
        <div className="xl:col-span-7 space-y-6">
          <SectionCard
            title="Hero Identity"
            description="Shown above the fold in your Hero section and About summary."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Display Name" required>
                <TextInput
                  value={profile.name || ''}
                  onChange={(e) => updateProfile({ name: e.target.value })}
                  placeholder="Harsh"
                />
              </Field>
              <Field
                label="Role / Kicker"
                hint="Displayed in monospace blue above your headline."
              >
                <TextInput
                  value={profile.title || ''}
                  onChange={(e) => updateProfile({ title: e.target.value })}
                  placeholder="Computer Science Student & Developer"
                />
              </Field>
              <Field label="Location">
                <TextInput
                  value={profile.location || ''}
                  onChange={(e) => updateProfile({ location: e.target.value })}
                  placeholder="India"
                />
              </Field>
              <Field label="University / Education Summary">
                <TextInput
                  value={profile.currentEducation || ''}
                  onChange={(e) => updateProfile({ currentEducation: e.target.value })}
                  placeholder="B.Tech in Computer Science"
                />
              </Field>
              <Field
                label="Focus Areas"
                hint="Comma-separated. Used in profile.ts card and About summary."
                className="sm:col-span-2"
              >
                <TextInput
                  value={profile.focus || ''}
                  onChange={(e) => updateProfile({ focus: e.target.value })}
                  placeholder="AI Systems, Full-Stack Web, Applied ML"
                />
              </Field>
              <Field
                label="Hero Intro Lead"
                hint="Short 1–2 sentence intro shown below the headline."
                className="sm:col-span-2"
              >
                <TextArea
                  rows={2}
                  value={profile.shortIntro || ''}
                  onChange={(e) => updateProfile({ shortIntro: e.target.value })}
                  placeholder="Building reliable full-stack applications and practical AI tools."
                />
              </Field>
              <Field
                label="Full About Bio"
                hint="Displayed in the About section on the Home page."
                className="sm:col-span-2"
              >
                <TextArea
                  rows={4}
                  value={profile.bio || profile.about || ''}
                  onChange={(e) =>
                    updateProfile({ bio: e.target.value, about: e.target.value })
                  }
                  placeholder="Tell visitors what you build, study, and care about."
                />
              </Field>
            </div>

            <div className="mt-5 pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80">
              <Toggle
                checked={profile.availableForHire !== false}
                onChange={(checked) => updateProfile({ availableForHire: checked })}
                label="Open to Work / Opportunities"
                description="Controls the openToWork boolean inside the Hero profile.ts editor and availability note."
              />
            </div>
          </SectionCard>

          <SectionCard
            title="Contact & Social Profiles"
            description="Powers Hero social icons, Footer contact links, and the live GitHub Activity Dashboard."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Contact Email" required>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <TextInput
                    type="email"
                    className="pl-9"
                    value={profile.email || ''}
                    onChange={(e) => updateProfile({ email: e.target.value })}
                    placeholder="you@example.com"
                    mono
                  />
                </div>
              </Field>
              <Field
                label="GitHub Username"
                hint="Drives the live GitHub Activity Dashboard on Home."
              >
                <div className="relative">
                  <Github className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <TextInput
                    className="pl-9"
                    value={profile.githubUsername || ''}
                    onChange={(e) =>
                      updateProfile({ githubUsername: e.target.value.replace(/^@/, '') })
                    }
                    placeholder="harshna044"
                    mono
                  />
                </div>
              </Field>
              <Field label="GitHub Profile URL">
                <div className="relative">
                  <Github className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <TextInput
                    className="pl-9"
                    value={getSocialUrl('github')}
                    onChange={(e) => updateSocial('github', e.target.value)}
                    placeholder="https://github.com/username"
                    mono
                  />
                </div>
              </Field>
              <Field label="LinkedIn Profile URL">
                <div className="relative">
                  <Linkedin className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <TextInput
                    className="pl-9"
                    value={getSocialUrl('linkedin')}
                    onChange={(e) => updateSocial('linkedin', e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    mono
                  />
                </div>
              </Field>
              <Field label="Twitter / X URL">
                <div className="relative">
                  <Twitter className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <TextInput
                    className="pl-9"
                    value={getSocialUrl('twitter')}
                    onChange={(e) => updateSocial('twitter', e.target.value)}
                    placeholder="https://x.com/username"
                    mono
                  />
                </div>
              </Field>
              <Field label="Personal Website URL">
                <div className="relative">
                  <Globe className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <TextInput
                    className="pl-9"
                    value={getSocialUrl('website')}
                    onChange={(e) => updateSocial('website', e.target.value)}
                    placeholder="https://yoursite.dev"
                    mono
                  />
                </div>
              </Field>
            </div>
          </SectionCard>
        </div>

        {/* Right Live Editor Preview */}
        <div className="xl:col-span-5 xl:sticky xl:top-24">
          <div className="rounded-2xl border border-zinc-800/90 bg-[#0D0F16] overflow-hidden shadow-xl">
            <div className="flex items-center justify-between px-4 py-3 bg-[#131620] border-b border-zinc-800/80">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
              </div>
              <span className="font-mono text-[11.5px] text-zinc-400">
                profile.ts — Live Preview
              </span>
              <span className="w-10" />
            </div>
            <div className="h-px bg-gradient-to-r from-blue-500/50 via-violet-500/50 to-transparent" />
            <pre className="p-5 font-mono text-[12.5px] leading-[1.85] text-zinc-300 overflow-x-auto">
              <code>
                <span className="text-violet-400">export const</span>{' '}
                <span className="text-blue-400">developer</span> = {'{\n'}
                {'  '}name:{' '}
                <span className="text-emerald-400">
                  &apos;{profile.name || 'Harsh'}&apos;
                </span>
                ,{'\n'}
                {'  '}role:{' '}
                <span className="text-emerald-400">
                  &apos;{profile.title || 'CS Student & Developer'}&apos;
                </span>
                ,{'\n'}
                {'  '}focus: [{'\n'}
                {focusList.slice(0, 3).map((item, i) => (
                  <React.Fragment key={`${item}-${i}`}>
                    {'    '}
                    <span className="text-emerald-400">&apos;{item}&apos;</span>,{'\n'}
                  </React.Fragment>
                ))}
                {'  '}],{'\n'}
                {'  '}github:{' '}
                <span className="text-emerald-400">&apos;@{previewHandle}&apos;</span>,
                {'\n'}
                {'  '}email:{' '}
                <span className="text-emerald-400">
                  &apos;{profile.email || 'you@example.com'}&apos;
                </span>
                ,{'\n'}
                {'  '}openToWork:{' '}
                <span className="text-amber-400">
                  {profile.availableForHire !== false ? 'true' : 'false'}
                </span>
                ,{'\n'}
                {'}'}
              </code>
            </pre>
            <div className="px-4 py-2.5 bg-[#131620] border-t border-zinc-800/80 flex items-center justify-between font-mono text-[11px] text-zinc-500">
              <span>TypeScript · UTF-8</span>
              <span>{(data.skills || []).length} skills</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
