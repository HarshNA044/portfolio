import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  KeyRound,
  Check,
  AlertCircle,
} from 'lucide-react';
import { PortfolioData, PortfolioSettings } from '../../../types/portfolio';
import { api } from '../../../services/api';
import {
  SectionCard,
  Field,
  TextInput,
  TextArea,
  Toggle,
  TabHeader,
  PrimaryButton,
  SecondaryButton,
} from './ui';

interface AdminSettingsTabProps {
  data: PortfolioData;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
  onCommit: (nextData: PortfolioData) => Promise<void>;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  data,
  onChange,
  onCommit,
}) => {
  const importRef = useRef<HTMLInputElement>(null);
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const settings = data.settings;
  const vis = settings?.sectionVisibility;

  const updateSettings = (patch: Partial<PortfolioSettings>) => {
    onChange((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const toggleSection = (
    key: 'hero' | 'projects' | 'skills' | 'about' | 'githubActivity' | 'contact',
    checked: boolean
  ) => {
    onChange((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        sectionVisibility: {
          ...prev.settings.sectionVisibility,
          [key]: checked,
        },
      },
    }));
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Backup exported.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
          setBackupMsg('Invalid backup file format.');
          return;
        }
        await onCommit(parsed);
        setBackupMsg('Backup imported and saved.');
      } catch {
        setBackupMsg('Could not read JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 4) {
      setPwMsg('Password must be at least 4 characters.');
      return;
    }
    await api.changePassword(newPassword.trim());
    setNewPassword('');
    setPwMsg('Admin password updated.');
  };

  const handleReset = async () => {
    const fresh = await api.resetPortfolio();
    await onCommit(fresh);
    setConfirmReset(false);
    setBackupMsg('Portfolio reset to default content.');
  };

  return (
    <div className="space-y-6">
      <TabHeader
        kicker="Configuration"
        title="Site Settings & Backups"
        description="Control your navbar wordmark, SEO metadata, section visibility toggles, JSON backups, and admin password."
      />

      {/* Brand & SEO */}
      <SectionCard
        title="Brand & SEO"
        description="Updates your navbar wordmark, browser tab title, and search engine meta description."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Navbar Wordmark">
            <TextInput
              value={settings?.portfolioName || ''}
              onChange={(e) => updateSettings({ portfolioName: e.target.value })}
              placeholder="Harsh"
            />
          </Field>
          <Field label="Browser Tab / SEO Title">
            <TextInput
              value={settings?.seoTitle || ''}
              onChange={(e) => updateSettings({ seoTitle: e.target.value })}
              placeholder="Harsh — Developer Portfolio"
            />
          </Field>
          <Field label="Meta Description" className="sm:col-span-2">
            <TextArea
              rows={2}
              value={settings?.seoDescription || ''}
              onChange={(e) => updateSettings({ seoDescription: e.target.value })}
              placeholder="Computer Science student building full-stack software and practical AI tools."
            />
          </Field>
        </div>
      </SectionCard>

      {/* Home Page Section Visibility */}
      <SectionCard
        title="Home Section Visibility"
        description="Show or hide any section on your Home page without losing its content."
      >
        <div className="space-y-4">
          <Toggle
            checked={vis?.hero !== false}
            onChange={(c) => toggleSection('hero', c)}
            label="Hero Section"
            description="Headline, intro lead, action buttons, and interactive profile.ts editor window."
          />
          <div className="border-t border-zinc-200/70 dark:border-zinc-800/70 pt-4">
            <Toggle
              checked={vis?.projects !== false}
              onChange={(c) => toggleSection('projects', c)}
              label="Featured Projects Bento Grid"
              description="Showcases your featured case studies on the Home page."
            />
          </div>
          <div className="border-t border-zinc-200/70 dark:border-zinc-800/70 pt-4">
            <Toggle
              checked={vis?.skills !== false}
              onChange={(c) => toggleSection('skills', c)}
              label="Skills Section"
              description="Frontend, Backend, Database, and Tools technology groups."
            />
          </div>
          <div className="border-t border-zinc-200/70 dark:border-zinc-800/70 pt-4">
            <Toggle
              checked={vis?.about !== false}
              onChange={(c) => toggleSection('about', c)}
              label="About & Experience Timeline"
              description="Short bio summary card and scroll-linked career timeline."
            />
          </div>
          <div className="border-t border-zinc-200/70 dark:border-zinc-800/70 pt-4">
            <Toggle
              checked={vis?.githubActivity !== false}
              onChange={(c) => toggleSection('githubActivity', c)}
              label="Live GitHub Activity Dashboard"
              description="Contribution heatmap and repository insights inside the About section."
            />
          </div>
          <div className="border-t border-zinc-200/70 dark:border-zinc-800/70 pt-4">
            <Toggle
              checked={vis?.contact !== false}
              onChange={(c) => toggleSection('contact', c)}
              label="Contact Form Section"
              description="Displays the validated contact form above the Footer on Home."
            />
          </div>
        </div>
      </SectionCard>

      {/* Backups & Security */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard
          title="JSON Backup & Restore"
          description="Export your entire portfolio as a portable JSON file or restore from an earlier backup."
        >
          <div className="flex flex-wrap gap-2.5">
            <PrimaryButton onClick={handleExport}>
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </PrimaryButton>
            <SecondaryButton onClick={() => importRef.current?.click()}>
              <Upload className="w-4 h-4" />
              <span>Import JSON</span>
            </SecondaryButton>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
          {backupMsg && (
            <p className="mt-3 text-[12.5px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>{backupMsg}</span>
            </p>
          )}
        </SectionCard>

        <SectionCard
          title="Admin Password"
          description="Change the password used to unlock this Studio dashboard."
        >
          <form onSubmit={handlePasswordChange} className="flex gap-2">
            <TextInput
              type="password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setPwMsg(null);
              }}
              placeholder="New password..."
            />
            <PrimaryButton type="submit" className="shrink-0">
              <KeyRound className="w-4 h-4" />
              <span>Update</span>
            </PrimaryButton>
          </form>
          {pwMsg && (
            <p className="mt-3 text-[12.5px] font-mono text-blue-600 dark:text-blue-400">
              {pwMsg}
            </p>
          )}
        </SectionCard>
      </div>

      {/* Danger Zone */}
      <SectionCard
        title="Reset Portfolio"
        description="Restore initial sample content. Consider exporting a JSON backup first."
      >
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset to Defaults</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4" />
              <span>Are you sure? This replaces your current CMS data.</span>
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-[13px] font-medium cursor-pointer"
            >
              Confirm Reset
            </button>
            <SecondaryButton onClick={() => setConfirmReset(false)}>Cancel</SecondaryButton>
          </div>
        )}
      </SectionCard>
    </div>
  );
};
