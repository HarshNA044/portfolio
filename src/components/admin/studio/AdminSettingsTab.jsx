import React, { useRef, useState } from 'react';
import { Download, Upload, RotateCcw, KeyRound, Check, AlertCircle, GripVertical, ArrowUp, ArrowDown } from 'lucide-react';
import { Reorder } from 'motion/react';
import { api } from '../../../services/api';
import { DEFAULT_HOME_SECTION_ORDER, HOME_SECTION_META, resolveHomeSectionOrder } from '../../../utils/sectionOrder';
import { SectionCard, Field, TextInput, TextArea, Toggle, TabHeader, PrimaryButton, SecondaryButton, } from './ui';
export const AdminSettingsTab = ({ data, onChange, onCommit, }) => {
    const importRef = useRef(null);
    const [newPassword, setNewPassword] = useState('');
    const [pwMsg, setPwMsg] = useState(null);
    const [backupMsg, setBackupMsg] = useState(null);
    const [confirmReset, setConfirmReset] = useState(false);
    const settings = data.settings;
    const vis = settings?.sectionVisibility;
    const sectionOrder = resolveHomeSectionOrder(settings);
    const isDefaultOrder = sectionOrder.every((k, i) => k === DEFAULT_HOME_SECTION_ORDER[i]);
    const updateSettings = (patch) => {
        onChange((prev) => ({
            ...prev,
            settings: {
                ...prev.settings,
                ...patch,
            },
        }));
    };
    const updateSectionOrder = (nextOrder) => {
        updateSettings({
            homeSectionOrder: nextOrder,
            sectionOrder: [...nextOrder, 'contact'],
        });
    };
    const moveSection = (index, direction) => {
        const target = index + direction;
        if (target < 0 || target >= sectionOrder.length)
            return;
        const next = [...sectionOrder];
        const [moved] = next.splice(index, 1);
        next.splice(target, 0, moved);
        updateSectionOrder(next);
    };
    const toggleSection = (key, checked) => {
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
    const handleImport = (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file)
            return;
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
            }
            catch {
                setBackupMsg('Could not read JSON backup file.');
            }
        };
        reader.readAsText(file);
    };
    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (newPassword.trim().length < 4) {
            setPwMsg('Password must be at least 4 characters.');
            return;
        }
        const ok = await api.changePassword(newPassword.trim());
        setNewPassword('');
        setPwMsg(ok
            ? 'Admin password updated.'
            : 'Password login is managed via server environment variables or Google Sign-In.');
    };
    const handleReset = async () => {
        const fresh = await api.resetPortfolio();
        await onCommit(fresh);
        setConfirmReset(false);
        setBackupMsg('Portfolio reset to default content.');
    };
    return (<div className="space-y-6">
      <TabHeader kicker="Configuration" title="Site Settings & Backups" description="Control your navbar wordmark, SEO metadata, section order and visibility, JSON backups, and admin password."/>

      {/* Brand & SEO */}
      <SectionCard title="Brand & SEO" description="Updates your navbar wordmark, browser tab title, and search engine meta description.">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Navbar Wordmark">
            <TextInput value={settings?.portfolioName || ''} onChange={(e) => updateSettings({ portfolioName: e.target.value })} placeholder="Harsh"/>
          </Field>
          <Field label="Browser Tab / SEO Title">
            <TextInput value={settings?.seoTitle || ''} onChange={(e) => updateSettings({ seoTitle: e.target.value })} placeholder="Harsh — Developer Portfolio"/>
          </Field>
          <Field label="Meta Description" className="sm:col-span-2">
            <TextArea rows={2} value={settings?.seoDescription || ''} onChange={(e) => updateSettings({ seoDescription: e.target.value })} placeholder="Computer Science student building full-stack software and practical AI tools."/>
          </Field>
        </div>
      </SectionCard>

      {/* Home Page Section Order & Visibility */}
      <SectionCard title="Home Section Order & Visibility" description="Drag sections or use the arrow buttons to change their order on your Home page. Toggle any section on or off without losing its content.">
        <div className="space-y-4">
          {!isDefaultOrder && (<div className="flex justify-end">
              <button type="button" onClick={() => updateSectionOrder(DEFAULT_HOME_SECTION_ORDER)} className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5"/>
                <span>Reset default order</span>
              </button>
            </div>)}

          <Reorder.Group axis="y" values={sectionOrder} onReorder={updateSectionOrder} className="space-y-2.5">
            {sectionOrder.map((key, idx) => {
            const meta = HOME_SECTION_META[key];
            if (!meta)
                return null;
            const visible = vis?.[key] !== false;
            return (<Reorder.Item key={key} value={key} className="flex items-center gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 px-3 py-3 cursor-grab active:cursor-grabbing">
                  <GripVertical className="w-4 h-4 text-zinc-400 dark:text-zinc-500 shrink-0" aria-hidden="true"/>

                  <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500 tabular-nums w-5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <div className="flex-1 min-w-0 pr-2">
                    <Toggle checked={visible} onChange={(c) => toggleSection(key, c)} label={meta.label} description={meta.description}/>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => moveSection(idx, -1)} disabled={idx === 0} aria-label={`Move ${meta.label} up`} title="Move up" className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer">
                      <ArrowUp className="w-3.5 h-3.5"/>
                    </button>
                    <button type="button" onClick={() => moveSection(idx, 1)} disabled={idx === sectionOrder.length - 1} aria-label={`Move ${meta.label} down`} title="Move down" className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer">
                      <ArrowDown className="w-3.5 h-3.5"/>
                    </button>
                  </div>
                </Reorder.Item>);
        })}
          </Reorder.Group>

          <div className="border-t border-zinc-200/70 dark:border-zinc-800/70 pt-4 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Fixed Position Sections
            </p>
            <Toggle checked={vis?.githubActivity !== false} onChange={(c) => toggleSection('githubActivity', c)} label="Live GitHub Activity Dashboard" description="Contribution heatmap and repository insights inside the About section."/>
            <div className="border-t border-zinc-200/70 dark:border-zinc-800/70 pt-4">
              <Toggle checked={vis?.contact !== false} onChange={(c) => toggleSection('contact', c)} label="Contact Form Section" description="Displays the validated contact form above the Footer on Home."/>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Backups & Security */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="JSON Backup & Restore" description="Export your entire portfolio as a portable JSON file or restore from an earlier backup.">
          <div className="flex flex-wrap gap-2.5">
            <PrimaryButton onClick={handleExport}>
              <Download className="w-4 h-4"/>
              <span>Export JSON</span>
            </PrimaryButton>
            <SecondaryButton onClick={() => importRef.current?.click()}>
              <Upload className="w-4 h-4"/>
              <span>Import JSON</span>
            </SecondaryButton>
            <input ref={importRef} type="file" accept="application/json,.json" onChange={handleImport} className="hidden"/>
          </div>
          {backupMsg && (<p className="mt-3 text-[12.5px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5"/>
              <span>{backupMsg}</span>
            </p>)}
        </SectionCard>

        <SectionCard title="Admin Password" description="Change the password used to unlock this Studio dashboard.">
          <form onSubmit={handlePasswordChange} className="flex gap-2">
            <TextInput type="password" value={newPassword} onChange={(e) => {
            setNewPassword(e.target.value);
            setPwMsg(null);
        }} placeholder="New password..."/>
            <PrimaryButton type="submit" className="shrink-0">
              <KeyRound className="w-4 h-4"/>
              <span>Update</span>
            </PrimaryButton>
          </form>
          {pwMsg && (<p className="mt-3 text-[12.5px] font-mono text-blue-600 dark:text-blue-400">
              {pwMsg}
            </p>)}
        </SectionCard>
      </div>

      {/* Danger Zone */}
      <SectionCard title="Reset Portfolio" description="Restore initial sample content. Consider exporting a JSON backup first.">
        {!confirmReset ? (<button type="button" onClick={() => setConfirmReset(true)} className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer">
            <RotateCcw className="w-4 h-4"/>
            <span>Reset to Defaults</span>
          </button>) : (<div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4"/>
              <span>Are you sure? This replaces your current CMS data.</span>
            </span>
            <button type="button" onClick={handleReset} className="rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-[13px] font-medium cursor-pointer">
              Confirm Reset
            </button>
            <SecondaryButton onClick={() => setConfirmReset(false)}>Cancel</SecondaryButton>
          </div>)}
      </SectionCard>
    </div>);
};
