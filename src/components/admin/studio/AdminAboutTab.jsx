import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { SectionCard, Field, TextInput, TextArea, ImageUploader, TabHeader, PrimaryButton } from './ui';

export const AdminAboutTab = ({ data, onChange }) => {
    const profile = data.profile || {};
    const education = data.education || [];

    const updateProfile = (patch) => {
        onChange((prev) => ({
            ...prev,
            profile: {
                ...prev.profile,
                ...patch,
            },
        }));
    };

    const addEducation = () => {
        const newItem = {
            id: `edu-${Date.now()}`,
            institution: 'University / Institute',
            degree: 'B.Tech',
            fieldOfStudy: 'Computer Science',
            startYear: '2022',
            endYear: '2026',
            location: 'India',
            grade: '',
            description: '',
            relevantCoursework: [],
            order: education.length + 1,
        };
        onChange((prev) => ({
            ...prev,
            education: [newItem, ...(prev.education || [])],
        }));
    };

    const updateEducation = (id, patch) => {
        onChange((prev) => ({
            ...prev,
            education: (prev.education || []).map((item) => item.id === id ? { ...item, ...patch } : item),
        }));
    };

    const deleteEducation = (id) => {
        onChange((prev) => ({
            ...prev,
            education: (prev.education || []).filter((item) => item.id !== id),
        }));
    };

    const moveEducation = (index, delta) => {
        const nextIdx = index + delta;
        if (nextIdx < 0 || nextIdx >= education.length)
            return;
        onChange((prev) => {
            const list = [...(prev.education || [])];
            const [moved] = list.splice(index, 1);
            list.splice(nextIdx, 0, moved);
            return {
                ...prev,
                education: list.map((item, i) => ({ ...item, order: i + 1 })),
            };
        });
    };

    return (
        <div className="space-y-6">
            <TabHeader
                kicker="About Section"
                title="About & Education"
                description="Edit the introduction paragraph, role, focus summary, and education entries shown in the About section on Home."
                action={
                    <PrimaryButton onClick={addEducation}>
                        <Plus className="w-4 h-4" />
                        <span>Add Education</span>
                    </PrimaryButton>
                }
            />

            {/* Bio, Role & Focus */}
            <SectionCard
                title="Introduction & Summary"
                description="The introduction paragraph lights up word by word as visitors scroll through the About section."
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="About Introduction" hint="Displayed as the justified scroll-reveal paragraph." className="sm:col-span-2">
                        <TextArea
                            rows={5}
                            value={profile.bio ?? profile.about ?? ''}
                            onChange={(e) => updateProfile({ bio: e.target.value, about: e.target.value })}
                            placeholder="Tell visitors what you build, study, and care about."
                        />
                    </Field>
                    <Field label="Role">
                        <TextInput
                            value={profile.title || ''}
                            onChange={(e) => updateProfile({ title: e.target.value })}
                            placeholder="Computer Science Student & Developer"
                        />
                    </Field>
                    <Field label="Focus" hint="Shown directly below Role in the About section.">
                        <TextInput
                            value={profile.focus || ''}
                            onChange={(e) => updateProfile({ focus: e.target.value })}
                            placeholder="Full-Stack Web, Developer Tools & Applied AI"
                        />
                    </Field>
                    <div className="sm:col-span-2 pt-2 border-t border-zinc-200/70 dark:border-zinc-800/70">
                        <ImageUploader
                            label="About Section Image"
                            value={profile.aboutImageUrl || ''}
                            onChange={(url) => updateProfile({ aboutImageUrl: url })}
                            aspect="video"
                            maxDim={1024}
                            hint="Optional. If left empty (or removed), the default coding illustration is shown."
                        />
                    </div>
                </div>
            </SectionCard>

            {/* Education List */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="font-display text-lg font-semibold text-[#101218] dark:text-[#F4F5F8]">
                            Education ({education.length})
                        </h3>
                        <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
                            Degrees and academic background listed inside your About section.
                        </p>
                    </div>
                </div>

                {education.length === 0 ? (
                    <SectionCard>
                        <p className="text-[14px] text-zinc-500 text-center py-6">
                            No education entries yet. Click &ldquo;Add Education&rdquo; to add your degree.
                        </p>
                    </SectionCard>
                ) : (
                    <div className="space-y-4">
                        {education.map((edu, idx) => (
                            <SectionCard
                                key={edu.id}
                                title={`${edu.degree || 'Degree'}${edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}`}
                                description={`${edu.institution || 'Institution'} · ${edu.startYear || ''} – ${edu.endYear || ''}`}
                                action={
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => moveEducation(idx, -1)}
                                            disabled={idx === 0}
                                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                                            title="Move up"
                                        >
                                            <ArrowUp className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => moveEducation(idx, 1)}
                                            disabled={idx === education.length - 1}
                                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                                            title="Move down"
                                        >
                                            <ArrowDown className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteEducation(edu.id)}
                                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-red-500 hover:border-red-500/40 cursor-pointer"
                                            title="Delete education"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                }
                            >
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <Field label="Institution" className="lg:col-span-2">
                                            <TextInput
                                                value={edu.institution || ''}
                                                onChange={(e) => updateEducation(edu.id, { institution: e.target.value })}
                                            />
                                        </Field>
                                        <Field label="Grade / CGPA">
                                            <TextInput
                                                value={edu.grade || ''}
                                                onChange={(e) => updateEducation(edu.id, { grade: e.target.value })}
                                                placeholder="9.0 CGPA"
                                            />
                                        </Field>
                                        <Field label="Degree">
                                            <TextInput
                                                value={edu.degree || ''}
                                                onChange={(e) => updateEducation(edu.id, { degree: e.target.value })}
                                                placeholder="B.Tech"
                                            />
                                        </Field>
                                        <Field label="Field of Study">
                                            <TextInput
                                                value={edu.fieldOfStudy || ''}
                                                onChange={(e) => updateEducation(edu.id, { fieldOfStudy: e.target.value })}
                                                placeholder="Computer Science & AI"
                                            />
                                        </Field>
                                        <Field label="Location">
                                            <TextInput
                                                value={edu.location || ''}
                                                onChange={(e) => updateEducation(edu.id, { location: e.target.value })}
                                            />
                                        </Field>
                                        <Field label="Start Year">
                                            <TextInput
                                                value={edu.startYear || ''}
                                                onChange={(e) => updateEducation(edu.id, { startYear: e.target.value })}
                                                placeholder="2022"
                                            />
                                        </Field>
                                        <Field label="End Year">
                                            <TextInput
                                                value={edu.endYear || ''}
                                                onChange={(e) => updateEducation(edu.id, { endYear: e.target.value })}
                                                placeholder="2026"
                                            />
                                        </Field>
                                    </div>

                                    <ImageUploader
                                        label="Institution Logo"
                                        value={edu.logoUrl || ''}
                                        onChange={(url) => updateEducation(edu.id, { logoUrl: url })}
                                        aspect="square"
                                        maxDim={256}
                                    />

                                    <Field label="Notes / Description">
                                        <TextArea
                                            rows={2}
                                            value={edu.description || ''}
                                            onChange={(e) => updateEducation(edu.id, { description: e.target.value })}
                                        />
                                    </Field>

                                    <Field label="Relevant Coursework" hint="Comma-separated list of courses.">
                                        <TextArea
                                            rows={2}
                                            value={Array.isArray(edu.relevantCoursework) ? edu.relevantCoursework.join(', ') : ''}
                                            onChange={(e) => updateEducation(edu.id, {
                                                relevantCoursework: e.target.value
                                                    .split(',')
                                                    .map((s) => s.trim())
                                                    .filter(Boolean),
                                            })}
                                            placeholder="Data Structures, DBMS, Operating Systems, Machine Learning"
                                        />
                                    </Field>
                                </div>
                            </SectionCard>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
