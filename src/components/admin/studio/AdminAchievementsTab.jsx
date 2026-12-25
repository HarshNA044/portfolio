import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Trophy } from 'lucide-react';
import { SectionCard, Field, TextInput, TextArea, TabHeader, PrimaryButton } from './ui';
import { formatExactDate, getTodayIsoDate, toIsoDateString } from '../../../utils/formatDate';

export const AdminAchievementsTab = ({ data, onChange }) => {
    const achievements = data.achievements || [];

    const addAchievement = () => {
        const newItem = {
            id: `ach-${Date.now()}`,
            title: 'New Achievement',
            organization: '',
            date: getTodayIsoDate(),
            positionOrResult: '',
            description: '',
            externalUrl: '',
            order: achievements.length + 1,
        };
        onChange((prev) => ({
            ...prev,
            achievements: [newItem, ...(prev.achievements || [])].map((item, idx) => ({
                ...item,
                order: idx + 1,
            })),
        }));
    };

    const updateAchievement = (id, patch) => {
        onChange((prev) => ({
            ...prev,
            achievements: (prev.achievements || []).map((item) => (item.id === id ? { ...item, ...patch } : item)),
        }));
    };

    const deleteAchievement = (id) => {
        onChange((prev) => ({
            ...prev,
            achievements: (prev.achievements || [])
                .filter((item) => item.id !== id)
                .map((item, idx) => ({ ...item, order: idx + 1 })),
        }));
    };

    const moveAchievement = (index, delta) => {
        const nextIdx = index + delta;
        if (nextIdx < 0 || nextIdx >= achievements.length)
            return;
        onChange((prev) => {
            const list = [...(prev.achievements || [])];
            const [moved] = list.splice(index, 1);
            list.splice(nextIdx, 0, moved);
            return {
                ...prev,
                achievements: list.map((item, i) => ({ ...item, order: i + 1 })),
            };
        });
    };

    return (
        <div className="space-y-6">
            <TabHeader
                kicker="Recognition & Credentials"
                title="Achievements"
                description="Review, edit, reorder, or add achievements fetched from your resume or entered manually."
                action={
                    <PrimaryButton onClick={addAchievement}>
                        <Plus className="w-4 h-4" />
                        <span>Add Achievement</span>
                    </PrimaryButton>
                }
            />

            {achievements.length === 0 ? (
                <SectionCard>
                    <div className="py-8 text-center space-y-2">
                        <Trophy className="w-7 h-7 text-zinc-400 mx-auto" />
                        <p className="text-[14px] font-medium text-[#101218] dark:text-[#F4F5F8]">
                            No achievements yet
                        </p>
                        <p className="text-[13px] text-zinc-500">
                            Import your resume under Resume &amp; Import or click &ldquo;Add Achievement&rdquo; above.
                        </p>
                    </div>
                </SectionCard>
            ) : (
                <div className="space-y-4">
                    {achievements.map((ach, idx) => {
                        const meta = [ach.positionOrResult, ach.organization, formatExactDate(ach.date)].filter(Boolean).join(' · ');
                        return (
                            <SectionCard
                                key={ach.id || `ach-${idx}`}
                                title={ach.title || 'Untitled Achievement'}
                                description={meta || 'Achievement entry'}
                                action={
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => moveAchievement(idx, -1)}
                                            disabled={idx === 0}
                                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                                            title="Move up"
                                        >
                                            <ArrowUp className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => moveAchievement(idx, 1)}
                                            disabled={idx === achievements.length - 1}
                                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                                            title="Move down"
                                        >
                                            <ArrowDown className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteAchievement(ach.id)}
                                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-red-500 hover:border-red-500/40 cursor-pointer"
                                            title="Delete achievement"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                }
                            >
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <Field label="Title" className="lg:col-span-2">
                                            <TextInput
                                                value={ach.title || ''}
                                                onChange={(e) => updateAchievement(ach.id, { title: e.target.value })}
                                                placeholder="Finalist, Pitchcraft Hackathon"
                                            />
                                        </Field>
                                        <Field label="Result / Badge">
                                            <TextInput
                                                value={ach.positionOrResult || ''}
                                                onChange={(e) => updateAchievement(ach.id, { positionOrResult: e.target.value })}
                                                placeholder="Finalist, Winner, Certified..."
                                            />
                                        </Field>
                                        <Field label="Organization / Issuer">
                                            <TextInput
                                                value={ach.organization || ''}
                                                onChange={(e) => updateAchievement(ach.id, { organization: e.target.value })}
                                                placeholder="Coursera, Udemy, IEEE..."
                                            />
                                        </Field>
                                        <Field label="Exact Date">
                                            <div className="flex gap-2">
                                                <input
                                                    type="date"
                                                    value={toIsoDateString(ach.date)}
                                                    onChange={(e) => {
                                                        if (e.target.value) {
                                                            updateAchievement(ach.id, { date: formatExactDate(e.target.value) });
                                                        }
                                                    }}
                                                    aria-label="Pick exact achievement date"
                                                    className="w-[42px] shrink-0 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#141722] px-2 py-2 text-[12px] text-[#101218] dark:text-[#F4F5F8] focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-colors cursor-pointer"
                                                />
                                                <TextInput
                                                    value={ach.date || ''}
                                                    onChange={(e) => updateAchievement(ach.id, { date: e.target.value })}
                                                    placeholder="October 18, 2025"
                                                />
                                            </div>
                                        </Field>
                                        <Field label="External Link (Optional)">
                                            <TextInput
                                                value={ach.externalUrl || ''}
                                                onChange={(e) => updateAchievement(ach.id, { externalUrl: e.target.value })}
                                                placeholder="https://..."
                                            />
                                        </Field>
                                    </div>

                                    <Field label="Description">
                                        <TextArea
                                            rows={3}
                                            value={ach.description || ''}
                                            onChange={(e) => updateAchievement(ach.id, { description: e.target.value })}
                                            placeholder="Brief summary of the achievement or credential..."
                                        />
                                    </Field>
                                </div>
                            </SectionCard>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
