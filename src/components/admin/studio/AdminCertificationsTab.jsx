import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Award } from 'lucide-react';
import { SectionCard, Field, TextInput, TextArea, TabHeader, PrimaryButton } from './ui';

export const AdminCertificationsTab = ({ data, onChange }) => {
    const certifications = data.certifications || [];

    const addCertification = () => {
        const newItem = {
            id: `cert-${Date.now()}`,
            name: 'New Certification',
            issuingOrganization: '',
            issueDate: new Date().getFullYear().toString(),
            credentialId: '',
            credentialUrl: '',
            description: '',
            skills: [],
            order: certifications.length + 1,
        };
        onChange((prev) => ({
            ...prev,
            certifications: [newItem, ...(prev.certifications || [])].map((item, idx) => ({
                ...item,
                order: idx + 1,
            })),
        }));
    };

    const updateCertification = (id, patch) => {
        onChange((prev) => ({
            ...prev,
            certifications: (prev.certifications || []).map((item) => (item.id === id ? { ...item, ...patch } : item)),
        }));
    };

    const deleteCertification = (id) => {
        onChange((prev) => ({
            ...prev,
            certifications: (prev.certifications || [])
                .filter((item) => item.id !== id)
                .map((item, idx) => ({ ...item, order: idx + 1 })),
        }));
    };

    const moveCertification = (index, delta) => {
        const nextIdx = index + delta;
        if (nextIdx < 0 || nextIdx >= certifications.length)
            return;
        onChange((prev) => {
            const list = [...(prev.certifications || [])];
            const [moved] = list.splice(index, 1);
            list.splice(nextIdx, 0, moved);
            return {
                ...prev,
                certifications: list.map((item, i) => ({ ...item, order: i + 1 })),
            };
        });
    };

    return (
        <div className="space-y-6">
            <TabHeader
                kicker="Verified Learning"
                title="Certifications"
                description="Manage certifications, courses, and skill badges shown in the separate Certifications section on your Home page."
                action={
                    <PrimaryButton onClick={addCertification}>
                        <Plus className="w-4 h-4" />
                        <span>Add Certification</span>
                    </PrimaryButton>
                }
            />

            {certifications.length === 0 ? (
                <SectionCard>
                    <div className="py-8 text-center space-y-2">
                        <Award className="w-7 h-7 text-zinc-400 mx-auto" />
                        <p className="text-[14px] font-medium text-[#101218] dark:text-[#F4F5F8]">
                            No certifications yet
                        </p>
                        <p className="text-[13px] text-zinc-500">
                            Import your resume under Resume &amp; Import or click &ldquo;Add Certification&rdquo; above.
                        </p>
                    </div>
                </SectionCard>
            ) : (
                <div className="space-y-4">
                    {certifications.map((cert, idx) => {
                        const meta = [cert.issuingOrganization, cert.issueDate].filter(Boolean).join(' · ');
                        return (
                            <SectionCard
                                key={cert.id || `cert-${idx}`}
                                title={cert.name || 'Untitled Certification'}
                                description={meta || 'Certification entry'}
                                action={
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => moveCertification(idx, -1)}
                                            disabled={idx === 0}
                                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                                            title="Move up"
                                        >
                                            <ArrowUp className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => moveCertification(idx, 1)}
                                            disabled={idx === certifications.length - 1}
                                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                                            title="Move down"
                                        >
                                            <ArrowDown className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteCertification(cert.id)}
                                            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-red-500 hover:border-red-500/40 cursor-pointer"
                                            title="Delete certification"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                }
                            >
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <Field label="Certification Name" className="lg:col-span-2">
                                            <TextInput
                                                value={cert.name || ''}
                                                onChange={(e) => updateCertification(cert.id, { name: e.target.value })}
                                                placeholder="SQL (Intermediate)"
                                            />
                                        </Field>
                                        <Field label="Issuing Organization">
                                            <TextInput
                                                value={cert.issuingOrganization || ''}
                                                onChange={(e) => updateCertification(cert.id, { issuingOrganization: e.target.value })}
                                                placeholder="Coursera, Udemy, Google Cloud..."
                                            />
                                        </Field>
                                        <Field label="Issue Date">
                                            <TextInput
                                                value={cert.issueDate || ''}
                                                onChange={(e) => updateCertification(cert.id, { issueDate: e.target.value })}
                                                placeholder="Oct 2024"
                                            />
                                        </Field>
                                        <Field label="Credential ID (Optional)">
                                            <TextInput
                                                value={cert.credentialId || ''}
                                                onChange={(e) => updateCertification(cert.id, { credentialId: e.target.value })}
                                                placeholder="UC-RAG-2024"
                                            />
                                        </Field>
                                        <Field label="Verification URL (Optional)">
                                            <TextInput
                                                value={cert.credentialUrl || ''}
                                                onChange={(e) => updateCertification(cert.id, { credentialUrl: e.target.value })}
                                                placeholder="https://..."
                                            />
                                        </Field>
                                    </div>

                                    <Field label="Skills Covered" hint="Separate skills with commas.">
                                        <TextInput
                                            value={(cert.skills || []).join(', ')}
                                            onChange={(e) => updateCertification(cert.id, {
                                                skills: e.target.value
                                                    .split(',')
                                                    .map((s) => s.trim())
                                                    .filter(Boolean),
                                            })}
                                            placeholder="Prompt Engineering, Gemini, Generative AI"
                                        />
                                    </Field>

                                    <Field label="Description (Optional)">
                                        <TextArea
                                            rows={2}
                                            value={cert.description || ''}
                                            onChange={(e) => updateCertification(cert.id, { description: e.target.value })}
                                            placeholder="Short note about what this certification covered..."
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
