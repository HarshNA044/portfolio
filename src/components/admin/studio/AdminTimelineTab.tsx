import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Briefcase,
  GraduationCap,
} from 'lucide-react';
import { EducationItem, ExperienceItem, PortfolioData } from '../../../types/portfolio';
import {
  SectionCard,
  Field,
  TextInput,
  TextArea,
  Toggle,
  ImageUploader,
  TabHeader,
  PrimaryButton,
} from './ui';

interface AdminTimelineTabProps {
  data: PortfolioData;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
}

export const AdminTimelineTab: React.FC<AdminTimelineTabProps> = ({ data, onChange }) => {
  const [subTab, setSubTab] = useState<'experience' | 'education'>('experience');

  const experience = data.experience || [];
  const education = data.education || [];

  // Experience helpers
  const addExperience = () => {
    const newItem: ExperienceItem = {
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

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    onChange((prev) => ({
      ...prev,
      experience: (prev.experience || []).map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const deleteExperience = (id: string) => {
    onChange((prev) => ({
      ...prev,
      experience: (prev.experience || []).filter((item) => item.id !== id),
    }));
  };

  const moveExperience = (index: number, delta: number) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= experience.length) return;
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

  // Education helpers
  const addEducation = () => {
    const newItem: EducationItem = {
      id: `edu-${Date.now()}`,
      institution: 'University / Institute',
      degree: 'B.Tech',
      fieldOfStudy: 'Computer Science',
      startYear: '2022',
      endYear: '2026',
      location: 'India',
      description: '',
      order: education.length + 1,
    };
    onChange((prev) => ({
      ...prev,
      education: [newItem, ...(prev.education || [])],
    }));
  };

  const updateEducation = (id: string, patch: Partial<EducationItem>) => {
    onChange((prev) => ({
      ...prev,
      education: (prev.education || []).map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const deleteEducation = (id: string) => {
    onChange((prev) => ({
      ...prev,
      education: (prev.education || []).filter((item) => item.id !== id),
    }));
  };

  const moveEducation = (index: number, delta: number) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= education.length) return;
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
        kicker="About Timeline"
        title="Experience & Education"
        description="Manage the entries shown on your scroll-linked timeline inside the About section."
        action={
          <PrimaryButton
            onClick={subTab === 'experience' ? addExperience : addEducation}
          >
            <Plus className="w-4 h-4" />
            <span>{subTab === 'experience' ? 'Add Role' : 'Add Education'}</span>
          </PrimaryButton>
        }
      />

      {/* Sub-tab switcher */}
      <div className="inline-flex rounded-xl p-1 border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#101219]">
        <button
          type="button"
          onClick={() => setSubTab('experience')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
            subTab === 'experience'
              ? 'bg-blue-600 text-white'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-[#101218] dark:hover:text-white'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Experience ({experience.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('education')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
            subTab === 'education'
              ? 'bg-blue-600 text-white'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-[#101218] dark:hover:text-white'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Education ({education.length})</span>
        </button>
      </div>

      {subTab === 'experience' ? (
        experience.length === 0 ? (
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
                        onChange={(e) =>
                          updateExperience(exp.id, { organization: e.target.value })
                        }
                      />
                    </Field>
                    <Field label="Location">
                      <TextInput
                        value={exp.location || ''}
                        onChange={(e) =>
                          updateExperience(exp.id, { location: e.target.value })
                        }
                      />
                    </Field>
                    <Field label="Start Date">
                      <TextInput
                        value={exp.startDate || ''}
                        onChange={(e) =>
                          updateExperience(exp.id, { startDate: e.target.value })
                        }
                        placeholder="May 2025"
                      />
                    </Field>
                    <Field label="End Date">
                      <TextInput
                        value={exp.endDate || ''}
                        onChange={(e) =>
                          updateExperience(exp.id, { endDate: e.target.value })
                        }
                        placeholder="Present"
                      />
                    </Field>
                    <Field label="Type">
                      <TextInput
                        value={exp.employmentType || ''}
                        onChange={(e) =>
                          updateExperience(exp.id, { employmentType: e.target.value })
                        }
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
                      onChange={(e) =>
                        updateExperience(exp.id, { description: e.target.value })
                      }
                    />
                  </Field>

                  <Field
                    label="Key Highlights / Responsibilities"
                    hint="One bullet point per line."
                  >
                    <TextArea
                      rows={3}
                      value={(exp.responsibilities || []).join('\n')}
                      onChange={(e) =>
                        updateExperience(exp.id, {
                          responsibilities: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Built REST APIs with FastAPI..."
                    />
                  </Field>

                  <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-800/70">
                    <Toggle
                      checked={exp.visible !== false}
                      onChange={(checked) =>
                        updateExperience(exp.id, { visible: checked })
                      }
                      label="Visible on live portfolio"
                      description="Hide this role without deleting it."
                    />
                  </div>
                </div>
              </SectionCard>
            ))}
          </div>
        )
      ) : education.length === 0 ? (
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
                      onChange={(e) =>
                        updateEducation(edu.id, { institution: e.target.value })
                      }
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
                      onChange={(e) =>
                        updateEducation(edu.id, { fieldOfStudy: e.target.value })
                      }
                      placeholder="Computer Science & AI"
                    />
                  </Field>
                  <Field label="Location">
                    <TextInput
                      value={edu.location || ''}
                      onChange={(e) =>
                        updateEducation(edu.id, { location: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Start Year">
                    <TextInput
                      value={edu.startYear || ''}
                      onChange={(e) =>
                        updateEducation(edu.id, { startYear: e.target.value })
                      }
                      placeholder="2022"
                    />
                  </Field>
                  <Field label="End Year">
                    <TextInput
                      value={edu.endYear || ''}
                      onChange={(e) =>
                        updateEducation(edu.id, { endYear: e.target.value })
                      }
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
                    onChange={(e) =>
                      updateEducation(edu.id, { description: e.target.value })
                    }
                  />
                </Field>
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </div>
  );
};
