import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { SectionCard, Field, TextInput, TextArea, Toggle, ImageUploader, TabHeader, PrimaryButton } from './ui';

export const AdminTimelineTab = ({ data, onChange }) => {
    const experience = data.experience || [];

    const addExperience = () => {
        const newItem = {
            id: `exp-${Date.now()}`,
            organization: 'Organization',
            role: 'Software Developer',
            startDate: 'Jan 2025',
            endDate: 'Present',
            location: 'Remote',
            description: '',
            responsibilities: [],
            technologies: [],
            order: experience.length + 1,
            visible: true,
        };
        onChange((prev) => ({
            ...prev,
            experience: [newItem, ...(prev.experience || [])],
        }));
    };

    const updateExperience = (id, patch) => {
        onChange((prev) => ({
            ...prev,
            experience: (prev.experience || []).map((item) => item.id === id ? { ...item, ...patch } : item),
        }));
    };

    const deleteExperience = (id) => {
        onChange((prev) => ({
            ...prev,
            experience: (prev.experience || []).filter((item) => item.id !== id),
        }));
    };

    const moveExperience = (index, delta) => {
        const nextIdx = index + delta;
        if (nextIdx < 0 || nextIdx >= experience.length)
            return;
        onChange((prev) => {
            const list = [...(prev.experience || [])];
            const [moved] = list.splice(index, 1);
            list.splice(nextIdx, 0, moved);
            return {
                ...prev,
                experience: list.map((item, i) => ({ ...item, order: i + 1 })),
            };
        });
    };

    return (
        <div className="space-y-6">
            <TabHeader
                kicker="Experience Timeline"
                title="Experience"
                description="Manage the roles shown on your standalone Experience timeline section. Education has moved to the About tab."
                action={
                    <PrimaryButton onClick={addExperience}>
                        <Plus className="w-4 h-4" />
                        <span>Add Role</span>
                    </PrimaryButton>
                }
            />

            {experience.length === 0 ? (
                <SectionCard>
                    <p className="text-[14px] text-zinc-500 text-center py-6">
                        No experience entries yet. Click &ldquo;Add Role&rdquo; to create your first milestone.
                    </p>
                </SectionCard>
            ) : (
                <div className="space-y-4">
                    {experience.map((exp, idx) => (
                        <SectionCard
                            key={exp.id}
                            title={exp.role || 'Untitled Role'}
                            description={`${exp.organization || 'Organization'} · ${exp.startDate || ''} – ${exp.endDate || 'Present'}`}
                            action={
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => moveExperience(idx, -1)}
                                        disabled={idx === 0}
                                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                                        title="Move up"
                                    >
                                        <ArrowUp className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => moveExperience(idx, 1)}
                                        disabled={idx === experience.length - 1}
                                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                                        title="Move down"
                                    >
                                        <ArrowDown className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => deleteExperience(exp.id)}
                                        className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-red-500 hover:border-red-500/40 cursor-pointer"
                                        title="Delete role"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            }
                        >
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <Field label="Role / Title">
                                        <TextInput
                                            value={exp.role || ''}
                                            onChange={(e) => updateExperience(exp.id, { role: e.target.value })}
                                        />
                                    </Field>
                                    <Field label="Organization">
                                        <TextInput
                                            value={exp.organization || ''}
                                            onChange={(e) => updateExperience(exp.id, { organization: e.target.value })}
                                        />
                                    </Field>
                                    <Field label="Location">
                                        <TextInput
                                            value={exp.location || ''}
                                            onChange={(e) => updateExperience(exp.id, { location: e.target.value })}
                                        />
                                    </Field>
                                    <Field label="Start Date">
                                        <TextInput
                                            value={exp.startDate || ''}
                                            onChange={(e) => updateExperience(exp.id, { startDate: e.target.value })}
                                            placeholder="May 2025"
                                        />
                                    </Field>
                                    <Field label="End Date">
                                        <TextInput
                                            value={exp.endDate || ''}
                                            onChange={(e) => updateExperience(exp.id, { endDate: e.target.value })}
                                            placeholder="Present"
                                        />
                                    </Field>
                                    <Field label="Type">
                                        <TextInput
                                            value={exp.employmentType || ''}
                                            onChange={(e) => updateExperience(exp.id, { employmentType: e.target.value })}
                                            placeholder="Internship, Full-time..."
                                        />
                                    </Field>
                                </div>

                                <ImageUploader
                                    label="Organization Logo"
                                    value={exp.logoUrl || ''}
                                    onChange={(url) => updateExperience(exp.id, { logoUrl: url })}
                                    aspect="square"
                                    maxDim={256}
                                    hint="Optional square icon/logo shown on the timeline."
                                />

                                <Field label="Summary Description">
                                    <TextArea
                                        rows={2}
                                        value={exp.description || ''}
                                        onChange={(e) => updateExperience(exp.id, { description: e.target.value })}
                                    />
                                </Field>

                                <Field label="Key Highlights / Responsibilities" hint="One bullet point per line.">
                                    <TextArea
                                        rows={3}
                                        value={(exp.responsibilities || []).join('\n')}
                                        onChange={(e) => updateExperience(exp.id, {
                                            responsibilities: e.target.value
                                                .split('\n')
                                                .map((s) => s.trim())
                                                .filter(Boolean),
                                        })}
                                        placeholder="Built REST APIs with FastAPI..."
                                    />
                                </Field>

                                <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-800/70">
                                    <Toggle
                                        checked={exp.visible !== false}
                                        onChange={(checked) => updateExperience(exp.id, { visible: checked })}
                                        label="Visible on live portfolio"
                                        description="Hide this role without deleting it."
                                    />
                                </div>
                            </div>
                        </SectionCard>
                    ))}
                </div>
            )}
        </div>
    );
};
