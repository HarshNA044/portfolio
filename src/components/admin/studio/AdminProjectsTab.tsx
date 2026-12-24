import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Star,
  ExternalLink,
  Github,
  Loader2,
  ChevronDown,
  ChevronUp,
  Code2,
  AlignLeft,
  List as ListIcon,
  Image as ImageIcon,
  Heading2,
  X,
  ArrowLeft,
  Download,
} from 'lucide-react';
import { PortfolioData, ProjectItem } from '../../../types/portfolio';
import { api } from '../../../services/api';
import { getProjectSlug } from '../../../utils/projectSlug';
import {
  SectionCard,
  Field,
  TextInput,
  TextArea,
  Select,
  Toggle,
  ImageUploader,
  TabHeader,
  PrimaryButton,
  SecondaryButton,
} from './ui';

interface AdminProjectsTabProps {
  data: PortfolioData;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
}

type PostSection = NonNullable<ProjectItem['sections']>[number];
type PostBlock = PostSection['blocks'][number];

const slugify = (val: string) =>
  val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const AdminProjectsTab: React.FC<AdminProjectsTabProps> = ({ data, onChange }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [techInput, setTechInput] = useState('');

  // GitHub importer state
  const [ghOpen, setGhOpen] = useState(false);
  const [ghInput, setGhInput] = useState('');
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);
  const [ghRepos, setGhRepos] = useState<any[]>([]);

  const cmsProjects = data.projects || [];

  const editingProject = useMemo(
    () => cmsProjects.find((p) => p.id === editingId) || null,
    [cmsProjects, editingId]
  );

  const createNewProject = () => {
    const id = `proj-${Date.now()}`;
    const newItem: ProjectItem = {
      id,
      slug: `new-project-${Date.now().toString().slice(-4)}`,
      title: 'Untitled Project',
      tagline: '',
      category: 'Full-Stack',
      shortDescription: 'Concise summary shown on the project card.',
      detailedDescription: '',
      thumbnailUrl: '',
      coverAlt: '',
      images: [],
      screenshots: [],
      sections: [
        {
          id: 'overview',
          title: 'Overview',
          blocks: [
            {
              type: 'paragraph',
              text: 'Introduce what this project does and why you built it.',
            },
          ],
        },
        {
          id: 'problem',
          title: 'Problem',
          blocks: [{ type: 'paragraph', text: 'Describe the problem you wanted to solve.' }],
        },
        {
          id: 'solution',
          title: 'Solution',
          blocks: [{ type: 'paragraph', text: 'Explain your architecture and approach.' }],
        },
      ],
      technologies: ['React', 'TypeScript'],
      features: [],
      status: 'Completed',
      displayDate: new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
      readingTime: '4 min read',
      role: 'Solo Developer',
      featured: false,
      order: cmsProjects.length + 1,
    };
    onChange((prev) => ({
      ...prev,
      projects: [newItem, ...(prev.projects || [])],
    }));
    setEditingId(id);
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    onChange((prev) => ({
      ...prev,
      projects: (prev.projects || []).map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteProject = (id: string) => {
    onChange((prev) => ({
      ...prev,
      projects: (prev.projects || []).filter((p) => p.id !== id),
    }));
    if (editingId === id) setEditingId(null);
  };

  const moveProject = (index: number, delta: number) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= cmsProjects.length) return;
    onChange((prev) => {
      const list = [...(prev.projects || [])];
      const [moved] = list.splice(index, 1);
      list.splice(nextIdx, 0, moved);
      return {
        ...prev,
        projects: list.map((p, i) => ({ ...p, order: i + 1 })),
      };
    });
  };

  // Tech chips
  const addTech = (p: ProjectItem) => {
    const val = techInput.trim();
    if (!val) return;
    if (!(p.technologies || []).some((t) => t.toLowerCase() === val.toLowerCase())) {
      updateProject(p.id, { technologies: [...(p.technologies || []), val] });
    }
    setTechInput('');
  };

  // GitHub import handlers
  const handleGitHubImport = async () => {
    const val = ghInput.trim();
    if (!val) return;
    setGhLoading(true);
    setGhError(null);
    setGhRepos([]);

    try {
      if (val.includes('github.com/') && val.split('github.com/')[1]?.includes('/')) {
        const res = await api.fetchGitHubRepo(val);
        if (res.success && res.project) {
          const imported: ProjectItem = {
            ...res.project,
            id: res.project.id || `proj-gh-${Date.now()}`,
            slug: slugify(res.project.title || `repo-${Date.now()}`),
            displayDate: new Date().toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            }),
            readingTime: '4 min read',
            role: 'Creator',
            featured: false,
            order: cmsProjects.length + 1,
          };
          onChange((prev) => ({
            ...prev,
            projects: [imported, ...(prev.projects || [])],
          }));
          setGhInput('');
          setGhOpen(false);
          setEditingId(imported.id);
        } else {
          setGhError(res.error || 'Could not fetch repository.');
        }
      } else {
        const username = val.replace(/^@/, '').replace(/https?:\/\/github\.com\//i, '').replace(/\/.*$/, '');
        const res = await api.fetchGitHubUserRepos(username);
        if (res.success && Array.isArray(res.repos)) {
          setGhRepos(res.repos);
        } else {
          setGhError(res.error || 'No public repositories found.');
        }
      }
    } catch (err: any) {
      setGhError(err?.message || 'GitHub import failed.');
    } finally {
      setGhLoading(false);
    }
  };

  const importRepoFromList = (repo: any) => {
    const title = repo.name || 'GitHub Project';
    const imported: ProjectItem = {
      id: `proj-gh-${repo.id || Date.now()}`,
      slug: slugify(title),
      title,
      tagline: repo.description || '',
      category: repo.language || 'Open Source',
      shortDescription: repo.description || `Open source repository: ${title}`,
      detailedDescription: repo.description || '',
      thumbnailUrl: '',
      images: [],
      screenshots: [],
      sections: [
        {
          id: 'overview',
          title: 'Overview',
          blocks: [
            {
              type: 'paragraph',
              text: repo.description || `Imported from GitHub (${repo.html_url || ''}).`,
            },
          ],
        },
      ],
      technologies: [
        ...(repo.language ? [repo.language] : []),
        ...(Array.isArray(repo.topics) ? repo.topics.slice(0, 5) : []),
      ],
      githubUrl: repo.html_url || repo.url,
      demoUrl: repo.homepage || undefined,
      features: [],
      status: 'Completed',
      displayDate: new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
      readingTime: '3 min read',
      role: 'Creator',
      featured: false,
      order: cmsProjects.length + 1,
    };
    onChange((prev) => ({
      ...prev,
      projects: [imported, ...(prev.projects || [])],
    }));
    setEditingId(imported.id);
    setGhOpen(false);
  };

  // =========================================================================
  // FULL CASE-STUDY EDITOR VIEW
  // =========================================================================
  if (editingProject) {
    const sections = editingProject.sections || [];
    const screenshots = editingProject.screenshots || [];

    const setSections = (next: PostSection[]) =>
      updateProject(editingProject.id, { sections: next });

    const addSection = () => {
      setSections([
        ...sections,
        {
          id: `sec-${Date.now()}`,
          title: 'New Section',
          blocks: [{ type: 'paragraph', text: '' }],
        },
      ]);
    };

    const updateSection = (idx: number, patch: Partial<PostSection>) => {
      const next = [...sections];
      next[idx] = { ...next[idx], ...patch };
      setSections(next);
    };

    const moveSection = (idx: number, delta: number) => {
      const target = idx + delta;
      if (target < 0 || target >= sections.length) return;
      const next = [...sections];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      setSections(next);
    };

    const deleteSection = (idx: number) => {
      setSections(sections.filter((_, i) => i !== idx));
    };

    const addBlock = (secIdx: number, type: PostBlock['type']) => {
      const block: PostBlock =
        type === 'heading'
          ? { type: 'heading', level: 3, text: 'Subheading' }
          : type === 'list'
          ? { type: 'list', items: ['First bullet point'] }
          : type === 'code'
          ? { type: 'code', language: 'typescript', filename: 'example.ts', code: '' }
          : type === 'image'
          ? { type: 'image', src: '', alt: '', caption: '' }
          : { type: 'paragraph', text: '' };
      const next = [...sections];
      next[secIdx] = { ...next[secIdx], blocks: [...next[secIdx].blocks, block] };
      setSections(next);
    };

    const updateBlock = (secIdx: number, blkIdx: number, nextBlock: PostBlock) => {
      const next = [...sections];
      const blocks = [...next[secIdx].blocks];
      blocks[blkIdx] = nextBlock;
      next[secIdx] = { ...next[secIdx], blocks };
      setSections(next);
    };

    const deleteBlock = (secIdx: number, blkIdx: number) => {
      const next = [...sections];
      next[secIdx] = {
        ...next[secIdx],
        blocks: next[secIdx].blocks.filter((_, i) => i !== blkIdx),
      };
      setSections(next);
    };

    const moveBlock = (secIdx: number, blkIdx: number, delta: number) => {
      const blocks = [...sections[secIdx].blocks];
      const target = blkIdx + delta;
      if (target < 0 || target >= blocks.length) return;
      const [moved] = blocks.splice(blkIdx, 1);
      blocks.splice(target, 0, moved);
      const next = [...sections];
      next[secIdx] = { ...next[secIdx], blocks };
      setSections(next);
    };

    const previewSlug = editingProject.slug || getProjectSlug(editingProject);

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="flex items-center gap-3 min-w-0">
            <SecondaryButton onClick={() => setEditingId(null)} className="shrink-0">
              <ArrowLeft className="w-4 h-4" />
              <span>All Projects</span>
            </SecondaryButton>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-[#101218] dark:text-[#F4F5F8] truncate">
                {editingProject.title || 'Untitled Project'}
              </h2>
              <div className="font-mono text-[11.5px] text-zinc-500 truncate">
                /projects/{previewSlug}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`/#/projects/${previewSlug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#141722] px-3.5 py-2 text-[13px] font-medium text-[#101218] dark:text-[#F4F5F8] hover:border-blue-500/60 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview Post</span>
            </a>
            <button
              type="button"
              onClick={() => deleteProject(editingProject.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        {/* Core Metadata */}
        <SectionCard
          title="Project Identity & Card Metadata"
          description="Displayed on the Bento Showcase, Projects archive card, and case-study header."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Title" required className="lg:col-span-2">
              <TextInput
                value={editingProject.title || ''}
                onChange={(e) => updateProject(editingProject.id, { title: e.target.value })}
              />
            </Field>
            <Field label="URL Slug" hint="/projects/<slug>">
              <TextInput
                mono
                value={editingProject.slug || ''}
                onChange={(e) =>
                  updateProject(editingProject.id, { slug: slugify(e.target.value) })
                }
                placeholder={getProjectSlug(editingProject)}
              />
            </Field>
            <Field label="Tagline" className="lg:col-span-3">
              <TextInput
                value={editingProject.tagline || ''}
                onChange={(e) =>
                  updateProject(editingProject.id, { tagline: e.target.value })
                }
                placeholder="One-line subtitle shown beneath the title on the case-study header."
              />
            </Field>
            <Field label="Short Description" className="lg:col-span-3">
              <TextArea
                rows={2}
                value={editingProject.shortDescription || ''}
                onChange={(e) =>
                  updateProject(editingProject.id, { shortDescription: e.target.value })
                }
              />
            </Field>
            <Field label="Display Date">
              <TextInput
                value={editingProject.displayDate || ''}
                onChange={(e) =>
                  updateProject(editingProject.id, { displayDate: e.target.value })
                }
                placeholder="February 2026"
              />
            </Field>
            <Field label="Reading Time">
              <TextInput
                value={editingProject.readingTime || ''}
                onChange={(e) =>
                  updateProject(editingProject.id, { readingTime: e.target.value })
                }
                placeholder="5 min read"
              />
            </Field>
            <Field label="Role">
              <TextInput
                value={editingProject.role || ''}
                onChange={(e) => updateProject(editingProject.id, { role: e.target.value })}
                placeholder="Solo Developer"
              />
            </Field>
            <Field label="Live Demo URL">
              <TextInput
                mono
                value={editingProject.demoUrl || ''}
                onChange={(e) =>
                  updateProject(editingProject.id, { demoUrl: e.target.value })
                }
                placeholder="https://..."
              />
            </Field>
            <Field label="GitHub Repository URL" className="lg:col-span-2">
              <TextInput
                mono
                value={editingProject.githubUrl || ''}
                onChange={(e) =>
                  updateProject(editingProject.id, { githubUrl: e.target.value })
                }
                placeholder="https://github.com/..."
              />
            </Field>
          </div>

          <div className="mt-5 pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80">
            <Toggle
              checked={Boolean(editingProject.featured)}
              onChange={(checked) =>
                updateProject(editingProject.id, { featured: checked })
              }
              label="Featured on Home Bento Showcase"
              description="Featured projects appear in the Home page's highlighted Bento grid (the first featured project gets the large left slot)."
            />
          </div>
        </SectionCard>

        {/* Cover Image & Tech Stack */}
        <SectionCard title="Cover Image & Technologies">
          <div className="space-y-6">
            <div className="space-y-3">
              <ImageUploader
                label="Cover Image"
                value={editingProject.thumbnailUrl || ''}
                onChange={(url) =>
                  updateProject(editingProject.id, { thumbnailUrl: url })
                }
                hint="Shown full-bleed inside the project card and across the case-study header."
              />
              <Field label="Cover Alt Text">
                <TextInput
                  value={editingProject.coverAlt || ''}
                  onChange={(e) =>
                    updateProject(editingProject.id, { coverAlt: e.target.value })
                  }
                  placeholder="Describe the cover image for accessibility"
                />
              </Field>
            </div>

            <div className="pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
              <span className="block text-[12px] font-mono font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Technologies & Tags
              </span>
              <div className="flex flex-wrap gap-2">
                {(editingProject.technologies || []).map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141722] font-mono text-[12px] text-[#101218] dark:text-[#F4F5F8]"
                  >
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateProject(editingProject.id, {
                          technologies: editingProject.technologies.filter((x) => x !== t),
                        })
                      }
                      className="text-zinc-400 hover:text-red-500 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <TextInput
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTech(editingProject);
                    }
                  }}
                  placeholder="Add technology (press Enter)..."
                />
                <SecondaryButton onClick={() => addTech(editingProject)}>
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </SecondaryButton>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Screenshots Gallery */}
        <SectionCard
          title={`Screenshots Gallery (${screenshots.length})`}
          description="Click-to-enlarge images shown in the case-study gallery."
          action={
            <SecondaryButton
              onClick={() =>
                updateProject(editingProject.id, {
                  screenshots: [...screenshots, { src: '', alt: '', caption: '' }],
                })
              }
            >
              <Plus className="w-4 h-4" />
              <span>Add Screenshot</span>
            </SecondaryButton>
          }
        >
          {screenshots.length === 0 ? (
            <p className="text-[13px] text-zinc-500">
              No screenshots added yet. Add images to show a clickable gallery inside this project post.
            </p>
          ) : (
            <div className="space-y-4">
              {screenshots.map((shot, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/60 dark:bg-[#141722] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11.5px] uppercase text-zinc-500">
                      Screenshot #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateProject(editingProject.id, {
                          screenshots: screenshots.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-zinc-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <ImageUploader
                    value={shot.src}
                    onChange={(url) => {
                      const next = [...screenshots];
                      next[idx] = { ...shot, src: url };
                      updateProject(editingProject.id, { screenshots: next });
                    }}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextInput
                      placeholder="Alt text"
                      value={shot.alt}
                      onChange={(e) => {
                        const next = [...screenshots];
                        next[idx] = { ...shot, alt: e.target.value };
                        updateProject(editingProject.id, { screenshots: next });
                      }}
                    />
                    <TextInput
                      placeholder="Caption (optional)"
                      value={shot.caption || ''}
                      onChange={(e) => {
                        const next = [...screenshots];
                        next[idx] = { ...shot, caption: e.target.value };
                        updateProject(editingProject.id, { screenshots: next });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Full Case-Study Sections Editor */}
        <SectionCard
          title={`Case-Study Post Sections (${sections.length})`}
          description="Compose your project post like a blog article using headings, paragraphs, lists, syntax-highlighted code blocks, and images. Sections automatically populate the sticky Table of Contents."
          action={
            <PrimaryButton onClick={addSection}>
              <Plus className="w-4 h-4" />
              <span>Add Section</span>
            </PrimaryButton>
          }
        >
          {sections.length === 0 ? (
            <p className="text-[13px] text-zinc-500 text-center py-6">
              No case-study sections yet. Click &ldquo;Add Section&rdquo; to start writing.
            </p>
          ) : (
            <div className="space-y-5">
              {sections.map((sec, secIdx) => (
                <div
                  key={sec.id || secIdx}
                  className="rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-50/50 dark:bg-[#141722] overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center gap-2 bg-white dark:bg-[#101219]">
                    <span className="font-mono text-[11px] text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded bg-blue-500/10">
                      0{secIdx + 1}
                    </span>
                    <input
                      value={sec.title}
                      onChange={(e) =>
                        updateSection(secIdx, {
                          title: e.target.value,
                          id: slugify(e.target.value) || sec.id,
                        })
                      }
                      className="flex-1 min-w-[160px] bg-transparent font-display text-[15px] font-semibold text-[#101218] dark:text-[#F4F5F8] focus:outline-none focus:text-blue-600 dark:focus:text-blue-400"
                      placeholder="Section title (e.g. Overview)"
                    />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSection(secIdx, -1)}
                        disabled={secIdx === 0}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(secIdx, 1)}
                        disabled={secIdx === sections.length - 1}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSection(secIdx)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    {sec.blocks.map((blk, blkIdx) => (
                      <div
                        key={blkIdx}
                        className="p-3.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#101219] space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
                            {blk.type}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveBlock(secIdx, blkIdx, -1)}
                              disabled={blkIdx === 0}
                              className="p-1 text-zinc-400 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveBlock(secIdx, blkIdx, 1)}
                              disabled={blkIdx === sec.blocks.length - 1}
                              className="p-1 text-zinc-400 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteBlock(secIdx, blkIdx)}
                              className="p-1 text-zinc-400 hover:text-red-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {blk.type === 'paragraph' && (
                          <TextArea
                            rows={3}
                            value={blk.text}
                            onChange={(e) =>
                              updateBlock(secIdx, blkIdx, {
                                ...blk,
                                text: e.target.value,
                              })
                            }
                            placeholder="Write paragraph copy..."
                          />
                        )}

                        {blk.type === 'heading' && (
                          <div className="flex gap-2">
                            <Select
                              className="w-24 shrink-0"
                              value={blk.level}
                              onChange={(e) =>
                                updateBlock(secIdx, blkIdx, {
                                  ...blk,
                                  level: Number(e.target.value) as 2 | 3,
                                })
                              }
                            >
                              <option value={2}>H2</option>
                              <option value={3}>H3</option>
                            </Select>
                            <TextInput
                              value={blk.text}
                              onChange={(e) =>
                                updateBlock(secIdx, blkIdx, {
                                  ...blk,
                                  text: e.target.value,
                                })
                              }
                              placeholder="Subheading text"
                            />
                          </div>
                        )}

                        {blk.type === 'list' && (
                          <div className="space-y-2">
                            <TextArea
                              rows={3}
                              value={(blk.items || []).join('\n')}
                              onChange={(e) =>
                                updateBlock(secIdx, blkIdx, {
                                  ...blk,
                                  items: e.target.value.split('\n'),
                                })
                              }
                              placeholder="One list item per line"
                            />
                            <label className="inline-flex items-center gap-2 text-[12px] text-zinc-500 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(blk.ordered)}
                                onChange={(e) =>
                                  updateBlock(secIdx, blkIdx, {
                                    ...blk,
                                    ordered: e.target.checked,
                                  })
                                }
                                className="accent-blue-600"
                              />
                              <span>Numbered list</span>
                            </label>
                          </div>
                        )}

                        {blk.type === 'code' && (
                          <div className="space-y-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <TextInput
                                mono
                                placeholder="Filename (e.g. retriever.py)"
                                value={blk.filename || ''}
                                onChange={(e) =>
                                  updateBlock(secIdx, blkIdx, {
                                    ...blk,
                                    filename: e.target.value,
                                  })
                                }
                              />
                              <TextInput
                                mono
                                placeholder="Language (e.g. python, typescript)"
                                value={blk.language}
                                onChange={(e) =>
                                  updateBlock(secIdx, blkIdx, {
                                    ...blk,
                                    language: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <TextArea
                              mono
                              rows={6}
                              value={blk.code}
                              onChange={(e) =>
                                updateBlock(secIdx, blkIdx, {
                                  ...blk,
                                  code: e.target.value,
                                })
                              }
                              placeholder="Paste code snippet..."
                            />
                          </div>
                        )}

                        {blk.type === 'image' && (
                          <div className="space-y-2">
                            <ImageUploader
                              value={blk.src}
                              onChange={(url) =>
                                updateBlock(secIdx, blkIdx, { ...blk, src: url })
                              }
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <TextInput
                                placeholder="Alt text"
                                value={blk.alt}
                                onChange={(e) =>
                                  updateBlock(secIdx, blkIdx, {
                                    ...blk,
                                    alt: e.target.value,
                                  })
                                }
                              />
                              <TextInput
                                placeholder="Caption (optional)"
                                value={blk.caption || ''}
                                onChange={(e) =>
                                  updateBlock(secIdx, blkIdx, {
                                    ...blk,
                                    caption: e.target.value,
                                  })
                                }
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="font-mono text-[11px] text-zinc-500 mr-1">
                        + Add block:
                      </span>
                      {(
                        [
                          { type: 'paragraph', label: 'Paragraph', icon: AlignLeft },
                          { type: 'heading', label: 'Heading', icon: Heading2 },
                          { type: 'list', label: 'List', icon: ListIcon },
                          { type: 'code', label: 'Code', icon: Code2 },
                          { type: 'image', label: 'Image', icon: ImageIcon },
                        ] as const
                      ).map((b) => {
                        const Icon = b.icon;
                        return (
                          <button
                            key={b.type}
                            type="button"
                            onClick={() => addBlock(secIdx, b.type)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101219] text-[12px] font-medium text-zinc-700 dark:text-zinc-300 hover:border-blue-500/60 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{b.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    );
  }

  // =========================================================================
  // PROJECTS LIST VIEW
  // =========================================================================
  return (
    <div className="space-y-6">
      <TabHeader
        kicker="Selected Work"
        title="Projects & Case Studies"
        description="Edit cover images, Bento featured slots, links, screenshots, and full blog-style case studies."
        action={
          <>
            <SecondaryButton onClick={() => setGhOpen(!ghOpen)}>
              <Github className="w-4 h-4" />
              <span>Import GitHub</span>
            </SecondaryButton>
            <PrimaryButton onClick={createNewProject}>
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </PrimaryButton>
          </>
        }
      />

      {/* GitHub Importer Drawer */}
      {ghOpen && (
        <SectionCard
          title="Import from GitHub"
          description="Paste a repository URL to import a single project, or a GitHub username to browse public repos."
          action={
            <button
              type="button"
              onClick={() => setGhOpen(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-[#101218] dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          }
        >
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <TextInput
                mono
                value={ghInput}
                onChange={(e) => setGhInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGitHubImport()}
                placeholder="https://github.com/user/repo  or  harshna044"
              />
              <PrimaryButton onClick={handleGitHubImport} disabled={ghLoading}>
                {ghLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>Fetch</span>
              </PrimaryButton>
            </div>
            {ghError && (
              <p className="text-[12.5px] text-red-600 dark:text-red-400">{ghError}</p>
            )}
            {ghRepos.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pt-2">
                {ghRepos.map((r) => (
                  <button
                    key={r.id || r.name}
                    type="button"
                    onClick={() => importRepoFromList(r)}
                    className="text-left p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#141722] hover:border-blue-500/60 transition-colors cursor-pointer"
                  >
                    <div className="font-mono text-[13px] font-semibold text-[#101218] dark:text-[#F4F5F8] truncate">
                      {r.name}
                    </div>
                    <p className="text-[12px] text-zinc-500 line-clamp-1 mt-0.5">
                      {r.description || 'No description'}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </SectionCard>
      )}

      {/* Project Grid */}
      {cmsProjects.length === 0 ? (
        <SectionCard>
          <div className="py-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141722] flex items-center justify-center mx-auto text-zinc-400 dark:text-zinc-500">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-[16px] font-semibold text-[#101218] dark:text-[#F4F5F8]">
                No projects added yet
              </h3>
              <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
                Create a new project case study or import a repository from GitHub to manage it here.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <SecondaryButton onClick={() => setGhOpen(true)}>
                <Github className="w-4 h-4" />
                <span>Import GitHub</span>
              </SecondaryButton>
              <PrimaryButton onClick={createNewProject}>
                <Plus className="w-4 h-4" />
                <span>New Project</span>
              </PrimaryButton>
            </div>
          </div>
        </SectionCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cmsProjects.map((project, cmsIndex) => {
            const slug = project.slug || getProjectSlug(project);
            const sectionsCount = project.sections?.length || 0;
            const dateLabel = project.displayDate || project.startDate || '';

            return (
              <div
                key={project.id}
                className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#101219] overflow-hidden flex flex-col hover:border-blue-500/40 transition-colors"
              >
                <div className="aspect-video bg-zinc-100 dark:bg-[#141722] relative overflow-hidden">
                  {project.thumbnailUrl ? (
                    <img
                      src={project.thumbnailUrl}
                      alt={project.coverAlt || project.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-zinc-600">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}
                  {project.featured && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-mono text-[11px] font-medium shadow">
                      <Star className="w-3 h-3 fill-current" />
                      <span>Featured</span>
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div className="min-w-0">
                    <h3 className="font-display text-[16px] font-bold text-[#101218] dark:text-[#F4F5F8] truncate">
                      {project.title}
                    </h3>
                    <div className="font-mono text-[11.5px] text-zinc-500 mt-0.5 truncate">
                      {[
                        dateLabel,
                        project.readingTime,
                        sectionsCount > 0 ? `${sectionsCount} sections` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ') || `/projects/${slug}`}
                    </div>
                  </div>

                  <p className="text-[13px] text-zinc-600 dark:text-zinc-400 line-clamp-2 mt-2 flex-1">
                    {project.shortDescription}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-zinc-200/70 dark:border-zinc-800/70">
                    <div className="flex items-center gap-1.5">
                      <PrimaryButton
                        onClick={() => setEditingId(project.id)}
                        className="px-3 py-1.5 text-[12.5px]"
                      >
                        Edit Post
                      </PrimaryButton>
                      <a
                        href={`/#/projects/${slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-[12.5px] text-zinc-600 dark:text-zinc-400 hover:text-[#101218] dark:hover:text-white transition-colors"
                        title="Open live case study"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveProject(cmsIndex, -1)}
                        disabled={cmsIndex === 0}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveProject(cmsIndex, 1)}
                        disabled={cmsIndex === cmsProjects.length - 1}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProject(project.id)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 cursor-pointer"
                        title="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
