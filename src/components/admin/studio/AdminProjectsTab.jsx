import React, { useMemo, useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Star, ExternalLink, Github, Loader2, ChevronDown, ChevronUp, Code2, AlignLeft, List as ListIcon, Image as ImageIcon, Heading2, X, ArrowLeft, Download, Eye, PenLine, Copy, FileText, } from 'lucide-react';
import { api } from '../../../services/api';
import { PROJECTS_DATA } from '../../../data/projects';
import { getProjectSlug } from '../../../utils/projectSlug';
import { fetchRepoReadmeWithStatus, getProjectRepoUrl, markdownToSections, parseGitHubRepoUrl, stripDuplicateLeadingH1 } from '../../../utils/readme';
import { ReadmeContent } from '../../common/ReadmeContent';
import { formatExactDate, getTodayIsoDate, resolveProjectDisplayDate, toIsoDateString } from '../../../utils/formatDate';
import { SectionCard, Field, TextInput, TextArea, Select, Toggle, ImageUploader, TabHeader, PrimaryButton, SecondaryButton, } from './ui';
const slugify = (val) => val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
export const AdminProjectsTab = ({ data, onChange }) => {
    const [editingId, setEditingId] = useState(null);
    const [techInput, setTechInput] = useState('');
    const [editorMode, setEditorMode] = useState('write'); // 'write' | 'preview'
    const [collapsedSections, setCollapsedSections] = useState({});
    // GitHub importer state
    const [ghOpen, setGhOpen] = useState(false);
    const [ghInput, setGhInput] = useState('');
    const [ghLoading, setGhLoading] = useState(false);
    const [ghError, setGhError] = useState(null);
    const [ghRepos, setGhRepos] = useState([]);
    const [readmeSyncingId, setReadmeSyncingId] = useState(null);
    const [syncingAllReadmes, setSyncingAllReadmes] = useState(false);
    const [readmeStatusById, setReadmeStatusById] = useState({});
    const [urlPromptId, setUrlPromptId] = useState(null);
    const [urlPromptValue, setUrlPromptValue] = useState('');
    const cmsProjects = data.projects || [];
    const editingProject = useMemo(() => cmsProjects.find((p) => p.id === editingId) || null, [cmsProjects, editingId]);

    const syncProjectReadme = async (project, overrideUrl = '') => {
        if (!project)
            return false;
        const resolvedUrl = String(overrideUrl || getProjectRepoUrl(project, PROJECTS_DATA)).trim();
        if (!resolvedUrl) {
            setUrlPromptId(project.id);
            setUrlPromptValue(project.githubUrl || '');
            setReadmeStatusById((prev) => ({
                ...prev,
                [project.id]: { ok: false, message: 'Add a GitHub repo URL to sync its README.md.' },
            }));
            return false;
        }
        setReadmeSyncingId(project.id);
        setReadmeStatusById((prev) => ({ ...prev, [project.id]: null }));
        try {
            const res = await fetchRepoReadmeWithStatus(resolvedUrl, { forceRefresh: true });
            if (!res.ok || !res.content) {
                setReadmeStatusById((prev) => ({
                    ...prev,
                    [project.id]: { ok: false, message: res.error || 'Could not fetch README.md.' },
                }));
                return false;
            }
            const meta = { owner: res.owner, repo: res.repo, branch: res.branch };
            const converted = markdownToSections(res.content, meta);
            const normalizedRepoUrl = /^https?:\/\//i.test(resolvedUrl)
                ? resolvedUrl
                : `https://github.com/${res.owner}/${res.repo}`;
            const patch = {
                githubUrl: normalizedRepoUrl,
                readme: res.content,
                detailedDescription: res.content.slice(0, 35000),
                ...(converted.length > 0 ? { sections: converted } : {}),
            };
            updateProject(project.id, patch);
            setUrlPromptId(null);
            setUrlPromptValue('');
            setReadmeStatusById((prev) => ({
                ...prev,
                [project.id]: {
                    ok: true,
                    message: `Synced ${res.owner}/${res.repo} (${res.branch}/${res.filename || 'README.md'}).`,
                },
            }));
            return true;
        }
        catch (err) {
            setReadmeStatusById((prev) => ({
                ...prev,
                [project.id]: { ok: false, message: err?.message || 'Failed to fetch README.md.' },
            }));
            return false;
        }
        finally {
            setReadmeSyncingId(null);
        }
    };

    const syncAllProjectReadmes = async () => {
        if (syncingAllReadmes || cmsProjects.length === 0)
            return;
        setSyncingAllReadmes(true);
        try {
            for (const project of cmsProjects) {
                const url = getProjectRepoUrl(project, PROJECTS_DATA);
                if (!url) {
                    setReadmeStatusById((prev) => ({
                        ...prev,
                        [project.id]: { ok: false, message: 'Skipped — no GitHub repo URL set.' },
                    }));
                    continue;
                }
                await syncProjectReadme(project, url);
            }
        }
        finally {
            setSyncingAllReadmes(false);
        }
    };
    const createNewProject = () => {
        const id = `proj-${Date.now()}`;
        const newItem = {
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
            date: getTodayIsoDate(),
            displayDate: formatExactDate(getTodayIsoDate()),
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
    const updateProject = (id, patch) => {
        onChange((prev) => ({
            ...prev,
            projects: (prev.projects || []).map((p) => (p.id === id ? { ...p, ...patch } : p)),
        }));
    };
    const deleteProject = (id) => {
        onChange((prev) => ({
            ...prev,
            projects: (prev.projects || []).filter((p) => p.id !== id),
        }));
        if (editingId === id)
            setEditingId(null);
    };
    const moveProject = (index, delta) => {
        const nextIdx = index + delta;
        if (nextIdx < 0 || nextIdx >= cmsProjects.length)
            return;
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
    const addTech = (p) => {
        const val = techInput.trim();
        if (!val)
            return;
        if (!(p.technologies || []).some((t) => t.toLowerCase() === val.toLowerCase())) {
            updateProject(p.id, { technologies: [...(p.technologies || []), val] });
        }
        setTechInput('');
    };
    const [ghImportingId, setGhImportingId] = useState(null);
    const makeUniqueSlug = (base, existingList) => {
        const clean = slugify(base) || `project-${Date.now().toString().slice(-4)}`;
        const used = new Set((existingList || []).map((p) => p.slug || getProjectSlug(p)));
        if (!used.has(clean))
            return clean;
        let n = 2;
        while (used.has(`${clean}-${n}`))
            n++;
        return `${clean}-${n}`;
    };
    const buildImportedProject = (rawProj, fallbackRepo = null) => {
        const title = rawProj.title || fallbackRepo?.name || 'GitHub Project';
        const description = rawProj.shortDescription || fallbackRepo?.description || `Open source project: ${title}`;
        const existingSections = Array.isArray(rawProj.sections) && rawProj.sections.length > 0
            ? rawProj.sections
            : [
                {
                    id: 'overview',
                    title: 'Overview',
                    blocks: [{ type: 'paragraph', text: description }],
                },
                ...(Array.isArray(rawProj.features) && rawProj.features.length > 0
                    ? [{
                        id: 'key-features',
                        title: 'Key Features',
                        blocks: [{ type: 'list', items: rawProj.features }],
                    }]
                    : []),
            ];
        const rawDemo = rawProj.demoUrl || fallbackRepo?.homepage || '';
        const normalizedDemo = rawDemo && !/^https?:\/\//i.test(rawDemo) && rawDemo.includes('.')
            ? `https://${rawDemo}`
            : rawDemo;
        return {
            ...rawProj,
            id: `proj-gh-${fallbackRepo?.id || Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            slug: makeUniqueSlug(rawProj.slug || title, cmsProjects),
            title,
            tagline: rawProj.tagline || fallbackRepo?.description || '',
            category: rawProj.category || fallbackRepo?.language || 'Open Source',
            shortDescription: description,
            detailedDescription: rawProj.detailedDescription || description,
            thumbnailUrl: rawProj.thumbnailUrl || '',
            images: rawProj.images || [],
            screenshots: rawProj.screenshots || [],
            sections: existingSections,
            technologies: Array.isArray(rawProj.technologies) && rawProj.technologies.length > 0
                ? rawProj.technologies
                : [
                    ...(fallbackRepo?.language ? [fallbackRepo.language] : []),
                    ...(Array.isArray(fallbackRepo?.topics) ? fallbackRepo.topics.slice(0, 6) : []),
                ],
            githubUrl: rawProj.githubUrl || fallbackRepo?.htmlUrl || fallbackRepo?.html_url || fallbackRepo?.url || '',
            demoUrl: normalizedDemo || '',
            features: Array.isArray(rawProj.features) ? rawProj.features : [],
            status: 'Completed',
            date: getTodayIsoDate(),
            displayDate: formatExactDate(getTodayIsoDate()),
            role: 'Creator',
            featured: false,
            order: cmsProjects.length + 1,
        };
    };
    // GitHub import handlers
    const handleGitHubImport = async () => {
        const val = ghInput.trim();
        if (!val)
            return;
        setGhLoading(true);
        setGhError(null);
        setGhRepos([]);
        try {
            const cleaned = val
                .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
                .replace(/^github\.com\//i, '')
                .split(/[?#]/)[0]
                .replace(/\/+$/, '');
            const isSingleRepo = cleaned.includes('/') && !val.startsWith('@');
            if (isSingleRepo) {
                const res = await api.fetchGitHubRepo(val);
                if (res.success && res.project) {
                    const imported = buildImportedProject(res.project);
                    onChange((prev) => ({
                        ...prev,
                        projects: [imported, ...(prev.projects || [])],
                    }));
                    setGhInput('');
                    setGhOpen(false);
                    setEditingId(imported.id);
                }
                else {
                    setGhError(res.error || 'Could not fetch repository.');
                }
            }
            else {
                const username = val.replace(/^@/, '').replace(/https?:\/\/(www\.)?github\.com\//i, '').replace(/\/.*$/, '');
                const res = await api.fetchGitHubUserRepos(username);
                if (res.success && Array.isArray(res.repos)) {
                    if (res.repos.length === 0) {
                        setGhError(`No public repositories found for "${username}".`);
                    }
                    else {
                        setGhRepos(res.repos);
                    }
                }
                else {
                    setGhError(res.error || 'No public repositories found.');
                }
            }
        }
        catch (err) {
            setGhError(err?.message || 'GitHub import failed.');
        }
        finally {
            setGhLoading(false);
        }
    };
    const importRepoFromList = async (repo) => {
        const repoUrl = repo.htmlUrl || repo.html_url || repo.fullName || repo.url || '';
        setGhImportingId(repo.id || repo.name);
        setGhError(null);
        try {
            let fullProject = null;
            if (repoUrl) {
                const res = await api.fetchGitHubRepo(repoUrl);
                if (res.success && res.project) {
                    fullProject = res.project;
                }
            }
            const imported = buildImportedProject(fullProject || {}, repo);
            onChange((prev) => ({
                ...prev,
                projects: [imported, ...(prev.projects || [])],
            }));
            setEditingId(imported.id);
            setGhOpen(false);
        }
        catch (err) {
            setGhError(err?.message || 'Failed to import repository details.');
        }
        finally {
            setGhImportingId(null);
        }
    };
    // =========================================================================
    // FULL CASE-STUDY EDITOR VIEW
    // =========================================================================
    if (editingProject) {
        const sections = editingProject.sections || [];
        const screenshots = editingProject.screenshots || [];
        const setSections = (next) => updateProject(editingProject.id, { sections: next });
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
        const updateSection = (idx, patch) => {
            const next = [...sections];
            next[idx] = { ...next[idx], ...patch };
            setSections(next);
        };
        const moveSection = (idx, delta) => {
            const target = idx + delta;
            if (target < 0 || target >= sections.length)
                return;
            const next = [...sections];
            const [moved] = next.splice(idx, 1);
            next.splice(target, 0, moved);
            setSections(next);
        };
        const deleteSection = (idx) => {
            setSections(sections.filter((_, i) => i !== idx));
        };
        const toggleSectionCollapse = (key) => {
            setCollapsedSections((prev) => ({ ...prev, [key]: !prev[key] }));
        };
        const duplicateSection = (idx) => {
            const orig = sections[idx];
            const copy = {
                ...orig,
                id: `sec-${Date.now()}-${idx}`,
                title: `${orig.title || 'Section'} (Copy)`,
                blocks: (orig.blocks || []).map((b) => ({
                    ...b,
                    ...(Array.isArray(b.items) ? { items: [...b.items] } : {}),
                })),
            };
            const next = [...sections];
            next.splice(idx + 1, 0, copy);
            setSections(next);
        };
        const duplicateBlock = (secIdx, blkIdx) => {
            const next = [...sections];
            const blocks = [...(next[secIdx].blocks || [])];
            const orig = blocks[blkIdx];
            const copy = {
                ...orig,
                ...(Array.isArray(orig.items) ? { items: [...orig.items] } : {}),
            };
            blocks.splice(blkIdx + 1, 0, copy);
            next[secIdx] = { ...next[secIdx], blocks };
            setSections(next);
        };
        const applyCaseStudyTemplate = () => {
            const stamp = Date.now();
            setSections([
                {
                    id: `overview-${stamp}`,
                    title: 'Overview',
                    blocks: [{ type: 'paragraph', text: editingProject.shortDescription || 'Summarize what this project does and who it helps.' }],
                },
                {
                    id: `problem-${stamp}`,
                    title: 'Problem',
                    blocks: [{ type: 'paragraph', text: 'Explain the challenge or gap you set out to solve.' }],
                },
                {
                    id: `architecture-${stamp}`,
                    title: 'Approach & Architecture',
                    blocks: [
                        { type: 'paragraph', text: 'Walk through the technical choices, data flow, and trade-offs.' },
                        { type: 'list', items: ['Key technical decision #1', 'Key technical decision #2', 'Key technical decision #3'] },
                    ],
                },
                {
                    id: `results-${stamp}`,
                    title: 'Outcomes',
                    blocks: [{ type: 'paragraph', text: 'Share measurable results, lessons learned, or what you would improve next.' }],
                },
            ]);
            setCollapsedSections({});
            setEditorMode('write');
        };
        const totalWords = sections.reduce((sum, sec) => {
            const titleWords = String(sec.title || '').trim().split(/\s+/).filter(Boolean).length;
            const blockWords = (sec.blocks || []).reduce((bSum, blk) => {
                if (blk.type === 'paragraph' || blk.type === 'heading') {
                    return bSum + String(blk.text || '').trim().split(/\s+/).filter(Boolean).length;
                }
                if (blk.type === 'list') {
                    return bSum + (blk.items || []).join(' ').trim().split(/\s+/).filter(Boolean).length;
                }
                return bSum;
            }, 0);
            return sum + titleWords + blockWords;
        }, 0);
        const addBlock = (secIdx, type) => {
            const block = type === 'heading'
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
        const updateBlock = (secIdx, blkIdx, nextBlock) => {
            const next = [...sections];
            const blocks = [...next[secIdx].blocks];
            blocks[blkIdx] = nextBlock;
            next[secIdx] = { ...next[secIdx], blocks };
            setSections(next);
        };
        const deleteBlock = (secIdx, blkIdx) => {
            const next = [...sections];
            next[secIdx] = {
                ...next[secIdx],
                blocks: next[secIdx].blocks.filter((_, i) => i !== blkIdx),
            };
            setSections(next);
        };
        const moveBlock = (secIdx, blkIdx, delta) => {
            const blocks = [...sections[secIdx].blocks];
            const target = blkIdx + delta;
            if (target < 0 || target >= blocks.length)
                return;
            const [moved] = blocks.splice(blkIdx, 1);
            blocks.splice(target, 0, moved);
            const next = [...sections];
            next[secIdx] = { ...next[secIdx], blocks };
            setSections(next);
        };
        const previewSlug = editingProject.slug || getProjectSlug(editingProject);
        return (<div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="flex items-center gap-3 min-w-0">
            <SecondaryButton onClick={() => setEditingId(null)} className="shrink-0">
              <ArrowLeft className="w-4 h-4"/>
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
            <a href={`/#/projects/${previewSlug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#141722] px-3.5 py-2 text-[13px] font-medium text-[#101218] dark:text-[#F4F5F8] hover:border-blue-500/60 transition-colors">
              <ExternalLink className="w-3.5 h-3.5"/>
              <span>Preview Post</span>
            </a>
            <button type="button" onClick={() => deleteProject(editingProject.id)} className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer">
              <Trash2 className="w-3.5 h-3.5"/>
              <span>Delete</span>
            </button>
          </div>
        </div>

        {/* Core Metadata */}
        <SectionCard title="Project Identity & Card Metadata" description="Displayed on the Bento Showcase, Projects archive card, and case-study header.">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Title" required className="lg:col-span-2">
              <TextInput value={editingProject.title || ''} onChange={(e) => updateProject(editingProject.id, { title: e.target.value })}/>
            </Field>
            <Field label="URL Slug" hint="/projects/<slug>">
              <TextInput mono value={editingProject.slug || ''} onChange={(e) => updateProject(editingProject.id, { slug: slugify(e.target.value) })} placeholder={getProjectSlug(editingProject)}/>
            </Field>
            <Field label="Tagline" className="lg:col-span-3">
              <TextInput value={editingProject.tagline || ''} onChange={(e) => updateProject(editingProject.id, { tagline: e.target.value })} placeholder="One-line subtitle shown beneath the title on the case-study header."/>
            </Field>
            <Field label="Short Description" className="lg:col-span-3">
              <TextArea rows={2} value={editingProject.shortDescription || ''} onChange={(e) => updateProject(editingProject.id, { shortDescription: e.target.value })}/>
            </Field>
            <Field label="Date" hint={editingProject.displayDate ? `Shown on site as: ${editingProject.displayDate}` : 'Pick a single date for this project.'}>
              <input
                type="date"
                value={toIsoDateString(editingProject.date || editingProject.endDate || editingProject.startDate || editingProject.displayDate)}
                onChange={(e) => {
                  const iso = e.target.value;
                  updateProject(editingProject.id, {
                    date: iso,
                    displayDate: iso ? formatExactDate(iso) : '',
                  });
                }}
                className="w-full rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-50/70 dark:bg-[#141722] px-3.5 py-2.5 text-[14px] text-[#101218] dark:text-[#F4F5F8] focus:outline-none focus:ring-2 focus:ring-blue-500/15 focus:border-blue-500 transition-colors"
              />
            </Field>
            <Field label="Role">
              <TextInput value={editingProject.role || ''} onChange={(e) => updateProject(editingProject.id, { role: e.target.value })} placeholder="Solo Developer"/>
            </Field>
            <Field label="Live Demo URL">
              <TextInput mono value={editingProject.demoUrl || ''} onChange={(e) => updateProject(editingProject.id, { demoUrl: e.target.value })} placeholder="https://..."/>
            </Field>
            <Field label="GitHub Repository URL" className="lg:col-span-3">
              <TextInput mono value={editingProject.githubUrl || ''} onChange={(e) => updateProject(editingProject.id, { githubUrl: e.target.value })} placeholder="https://github.com/..."/>
            </Field>
          </div>

          <div className="mt-5 pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80">
            <Toggle checked={Boolean(editingProject.featured)} onChange={(checked) => updateProject(editingProject.id, { featured: checked })} label="Featured on Home Bento Showcase" description="Featured projects appear in the Home page's highlighted Bento grid (the first featured project gets the large left slot)."/>
          </div>
        </SectionCard>

        {/* Cover Image & Tech Stack */}
        <SectionCard title="Cover Image & Technologies">
          <div className="space-y-6">
            <div className="space-y-3">
              <ImageUploader label="Cover Image" value={editingProject.thumbnailUrl || ''} maxDim={1280} maxChars={320000} onChange={(url) => updateProject(editingProject.id, { thumbnailUrl: url })} hint="Shown full-bleed inside the project card and across the case-study header."/>
              <Field label="Cover Alt Text">
                <TextInput value={editingProject.coverAlt || ''} onChange={(e) => updateProject(editingProject.id, { coverAlt: e.target.value })} placeholder="Describe the cover image for accessibility"/>
              </Field>
            </div>

            <div className="pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
              <span className="block text-[12px] font-mono font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Technologies & Tags
              </span>
              <div className="flex flex-wrap gap-2">
                {(editingProject.technologies || []).map((t) => (<span key={t} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141722] font-mono text-[12px] text-[#101218] dark:text-[#F4F5F8]">
                    <span>{t}</span>
                    <button type="button" onClick={() => updateProject(editingProject.id, {
                    technologies: editingProject.technologies.filter((x) => x !== t),
                })} className="text-zinc-400 hover:text-red-500 cursor-pointer">
                      <X className="w-3 h-3"/>
                    </button>
                  </span>))}
              </div>
              <div className="flex gap-2">
                <TextInput value={techInput} onChange={(e) => setTechInput(e.target.value)} onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addTech(editingProject);
                }
            }} placeholder="Add technology (press Enter)..."/>
                <SecondaryButton onClick={() => addTech(editingProject)}>
                  <Plus className="w-4 h-4"/>
                  <span>Add</span>
                </SecondaryButton>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Screenshots Gallery */}
        <SectionCard title={`Screenshots Gallery (${screenshots.length})`} description="Additional gallery images shown inside the project post. The cover image stays separate at the top of the page." action={<SecondaryButton onClick={() => updateProject(editingProject.id, {
                    screenshots: [...screenshots, { src: '', alt: '', caption: '' }],
                })}>
              <Plus className="w-4 h-4"/>
              <span>Add Screenshot</span>
            </SecondaryButton>}>
          {screenshots.length === 0 ? (<p className="text-[13px] text-zinc-500">
              No extra screenshots added yet. Add images here to show a clickable gallery inside this project post.
            </p>) : (<div className="space-y-4">
              {screenshots.map((shot, idx) => (<div key={idx} className="p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/60 dark:bg-[#141722] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11.5px] uppercase text-zinc-500">
                      Screenshot #{idx + 1}
                    </span>
                    <button type="button" onClick={() => updateProject(editingProject.id, {
                        screenshots: screenshots.filter((_, i) => i !== idx),
                    })} className="text-zinc-400 hover:text-red-500 cursor-pointer">
                      <Trash2 className="w-4 h-4"/>
                    </button>
                  </div>
                  <ImageUploader value={shot.src} maxDim={1120} maxChars={220000} onChange={(url) => {
                        const next = [...screenshots];
                        next[idx] = { ...shot, src: url };
                        updateProject(editingProject.id, { screenshots: next });
                    }}/>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextInput placeholder="Alt text" value={shot.alt} onChange={(e) => {
                        const next = [...screenshots];
                        next[idx] = { ...shot, alt: e.target.value };
                        updateProject(editingProject.id, { screenshots: next });
                    }}/>
                    <TextInput placeholder="Caption (optional)" value={shot.caption || ''} onChange={(e) => {
                        const next = [...screenshots];
                        next[idx] = { ...shot, caption: e.target.value };
                        updateProject(editingProject.id, { screenshots: next });
                    }}/>
                  </div>
                </div>))}
            </div>)}
        </SectionCard>

        {/* Full Case-Study Sections Editor */}
        <SectionCard
          title={`Post Writer · ${sections.length} section${sections.length === 1 ? '' : 's'} · ${totalWords} word${totalWords === 1 ? '' : 's'}`}
          description="Write structured sections with headings, paragraphs, lists, code snippets, and images. Switch to Preview to read the formatted post."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/80 dark:bg-[#141722]">
                <button
                  type="button"
                  onClick={() => setEditorMode('write')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    editorMode === 'write'
                      ? 'bg-white dark:bg-[#1E2230] text-[#101218] dark:text-[#F4F5F8] shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-[#101218] dark:hover:text-white'
                  }`}
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>Write</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode('preview')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    editorMode === 'preview'
                      ? 'bg-white dark:bg-[#1E2230] text-[#101218] dark:text-[#F4F5F8] shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-[#101218] dark:hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
              </div>
              <SecondaryButton
                disabled={readmeSyncingId === editingProject.id}
                onClick={() => syncProjectReadme(editingProject)}
              >
                {readmeSyncingId === editingProject.id ? <Loader2 className="w-4 h-4 animate-spin"/> : <Download className="w-4 h-4"/>}
                <span>{readmeSyncingId === editingProject.id ? 'Syncing...' : 'Sync README.md'}</span>
              </SecondaryButton>
              {editorMode === 'write' && (
                <PrimaryButton onClick={addSection}>
                  <Plus className="w-4 h-4"/>
                  <span>Add Section</span>
                </PrimaryButton>
              )}
            </div>
          }
        >
          {urlPromptId === editingProject.id && (
            <div className="mb-4 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#141722] flex flex-col sm:flex-row gap-2">
              <TextInput
                mono
                value={urlPromptValue}
                onChange={(e) => setUrlPromptValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && syncProjectReadme(editingProject, urlPromptValue)}
                placeholder="https://github.com/owner/repo"
              />
              <div className="flex gap-2 shrink-0">
                <PrimaryButton
                  disabled={readmeSyncingId === editingProject.id}
                  onClick={() => syncProjectReadme(editingProject, urlPromptValue)}
                >
                  <span>Fetch README</span>
                </PrimaryButton>
                <SecondaryButton onClick={() => setUrlPromptId(null)}>Cancel</SecondaryButton>
              </div>
            </div>
          )}
          {readmeStatusById[editingProject.id]?.message && (
            <p className={`mb-4 text-xs font-mono ${readmeStatusById[editingProject.id].ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              {readmeStatusById[editingProject.id].message}
            </p>
          )}
          {editorMode === 'preview' ? (
            <div className="max-w-[68ch] mx-auto py-2 space-y-6">
              <div className="space-y-2 pb-5 border-b border-zinc-200 dark:border-zinc-800">
                <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {[resolveProjectDisplayDate(editingProject), editingProject.role].filter(Boolean).join(' · ')}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
                  {editingProject.title || 'Untitled Project'}
                </h2>
                {(editingProject.tagline || editingProject.shortDescription) && (
                  <p className="text-[15.5px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {editingProject.tagline || editingProject.shortDescription}
                  </p>
                )}
              </div>

              {editingProject.readme && editingProject.readme.trim() ? (
                <ReadmeContent
                  markdown={stripDuplicateLeadingH1(editingProject.readme, editingProject.title)}
                  repoMeta={parseGitHubRepoUrl(getProjectRepoUrl(editingProject, PROJECTS_DATA))}
                />
              ) : sections.length === 0 ? (
                <p className="text-sm text-zinc-500 py-8 text-center">
                  No sections written yet. Switch back to Write to start drafting your post.
                </p>
              ) : (
                sections.map((sec, sIdx) => (
                  <div key={sec.id || sIdx} className="space-y-3">
                    <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
                      {sec.title || `Section ${sIdx + 1}`}
                    </h3>
                    {(sec.blocks || []).map((blk, bIdx) => {
                      if (blk.type === 'heading') {
                        return blk.level === 2 ? (
                          <h4 key={bIdx} className="font-display text-lg font-bold text-[#101218] dark:text-[#F4F5F8] pt-2">
                            {blk.text}
                          </h4>
                        ) : (
                          <h5 key={bIdx} className="font-display text-base font-semibold text-[#101218] dark:text-[#F4F5F8] pt-1">
                            {blk.text}
                          </h5>
                        );
                      }
                      if (blk.type === 'paragraph') {
                        return (
                          <p key={bIdx} className="text-[15px] leading-[1.78] text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">
                            {blk.text}
                          </p>
                        );
                      }
                      if (blk.type === 'list') {
                        const items = (blk.items || []).filter((item) => String(item || '').trim());
                        return blk.ordered ? (
                          <ol key={bIdx} className="list-decimal pl-5 space-y-1.5 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                            {items.map((item, i) => <li key={i}>{item}</li>)}
                          </ol>
                        ) : (
                          <ul key={bIdx} className="list-disc pl-5 space-y-1.5 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                            {items.map((item, i) => <li key={i}>{item}</li>)}
                          </ul>
                        );
                      }
                      if (blk.type === 'code') {
                        return (
                          <div key={bIdx} className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-zinc-950 text-zinc-100">
                            {(blk.filename || blk.language) && (
                              <div className="px-3.5 py-2 border-b border-zinc-800 flex items-center justify-between text-[11px] font-mono text-zinc-400">
                                <span>{blk.filename || blk.language}</span>
                                <span>{blk.language}</span>
                              </div>
                            )}
                            <pre className="p-3.5 text-xs font-mono overflow-x-auto leading-relaxed">
                              <code>{blk.code}</code>
                            </pre>
                          </div>
                        );
                      }
                      if (blk.type === 'image' && blk.src) {
                        return (
                          <figure key={bIdx} className="space-y-2">
                            <img src={blk.src} alt={blk.alt || ''} className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 object-cover" />
                            {blk.caption && (
                              <figcaption className="text-xs font-mono text-zinc-500">{blk.caption}</figcaption>
                            )}
                          </figure>
                        );
                      }
                      return null;
                    })}
                  </div>
                ))
              )}
            </div>
          ) : sections.length === 0 ? (
            <div className="py-10 text-center space-y-4">
              <FileText className="w-8 h-8 text-zinc-400 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#101218] dark:text-[#F4F5F8]">
                  Start writing your project post
                </p>
                <p className="text-[13px] text-zinc-500 max-w-md mx-auto">
                  Add sections manually or load a ready-made case study structure with Overview, Problem, Architecture, and Outcomes.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <SecondaryButton onClick={applyCaseStudyTemplate}>
                  <FileText className="w-4 h-4"/>
                  <span>Use Case Study Template</span>
                </SecondaryButton>
                <PrimaryButton onClick={addSection}>
                  <Plus className="w-4 h-4"/>
                  <span>Add Blank Section</span>
                </PrimaryButton>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {sections.map((sec, secIdx) => {
                const secKey = sec.id || `sec-${secIdx}`;
                const isCollapsed = Boolean(collapsedSections[secKey]);
                const blockCount = (sec.blocks || []).length;
                return (
                  <div key={secKey} className="rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-50/50 dark:bg-[#141722] overflow-hidden">
                    <div className="px-4 py-3 border-b border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center gap-2 bg-white dark:bg-[#101219]">
                      <button
                        type="button"
                        onClick={() => toggleSectionCollapse(secKey)}
                        aria-label={isCollapsed ? 'Expand section' : 'Collapse section'}
                        className="p-1 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-[#101218] dark:hover:text-white cursor-pointer"
                      >
                        <ChevronDown className={`w-4 h-4 transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
                      </button>
                      <span className="font-mono text-[11px] text-zinc-500 px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 tabular-nums">
                        {String(secIdx + 1).padStart(2, '0')}
                      </span>
                      <input
                        data-no-focus-outline="true"
                        value={sec.title ?? ''}
                        onChange={(e) => updateSection(secIdx, {
                          title: e.target.value,
                        })}
                        onBlur={(e) => {
                          const nextSlug = slugify(e.target.value);
                          if (!nextSlug || nextSlug === sec.id)
                            return;
                          const taken = sections.some((other, otherIdx) => otherIdx !== secIdx && other.id === nextSlug);
                          if (!taken) {
                            updateSection(secIdx, { id: nextSlug });
                          }
                        }}
                        className="flex-1 min-w-[140px] bg-transparent font-display text-[15px] font-semibold text-[#101218] dark:text-[#F4F5F8] focus:outline-none focus-visible:outline-none"
                        placeholder="Section title (e.g. Overview)"
                      />
                      <span className="hidden sm:inline font-mono text-[11px] text-zinc-400 mr-1 tabular-nums">
                        {blockCount} block{blockCount === 1 ? '' : 's'}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button type="button" onClick={() => moveSection(secIdx, -1)} disabled={secIdx === 0} title="Move section up" className="p-1.5 rounded-lg text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer">
                          <ChevronUp className="w-4 h-4"/>
                        </button>
                        <button type="button" onClick={() => moveSection(secIdx, 1)} disabled={secIdx === sections.length - 1} title="Move section down" className="p-1.5 rounded-lg text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer">
                          <ChevronDown className="w-4 h-4"/>
                        </button>
                        <button type="button" onClick={() => duplicateSection(secIdx)} title="Duplicate section" className="p-1.5 rounded-lg text-zinc-500 hover:text-[#101218] dark:hover:text-white cursor-pointer">
                          <Copy className="w-3.5 h-3.5"/>
                        </button>
                        <button type="button" onClick={() => deleteSection(secIdx)} title="Delete section" className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 cursor-pointer">
                          <Trash2 className="w-4 h-4"/>
                        </button>
                      </div>
                    </div>

                    {!isCollapsed && (
                      <div className="p-4 space-y-3">
                        {(sec.blocks || []).map((blk, blkIdx) => (
                          <div key={blkIdx} className="p-3.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#101219] space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
                                {blk.type}
                                {blk.type === 'list' && Array.isArray(blk.items)
                                  ? ` · ${blk.items.filter((x) => String(x || '').trim()).length} items`
                                  : ''}
                              </span>
                              <div className="flex items-center gap-0.5">
                                <button type="button" onClick={() => moveBlock(secIdx, blkIdx, -1)} disabled={blkIdx === 0} title="Move block up" className="p-1 text-zinc-400 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer">
                                  <ArrowUp className="w-3.5 h-3.5"/>
                                </button>
                                <button type="button" onClick={() => moveBlock(secIdx, blkIdx, 1)} disabled={blkIdx === sec.blocks.length - 1} title="Move block down" className="p-1 text-zinc-400 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer">
                                  <ArrowDown className="w-3.5 h-3.5"/>
                                </button>
                                <button type="button" onClick={() => duplicateBlock(secIdx, blkIdx)} title="Duplicate block" className="p-1 text-zinc-400 hover:text-[#101218] dark:hover:text-white cursor-pointer">
                                  <Copy className="w-3 h-3"/>
                                </button>
                                <button type="button" onClick={() => deleteBlock(secIdx, blkIdx)} title="Delete block" className="p-1 text-zinc-400 hover:text-red-500 cursor-pointer">
                                  <Trash2 className="w-3.5 h-3.5"/>
                                </button>
                              </div>
                            </div>

                            {blk.type === 'paragraph' && (
                              <TextArea
                                rows={4}
                                value={blk.text}
                                onChange={(e) => updateBlock(secIdx, blkIdx, { ...blk, text: e.target.value })}
                                placeholder="Write clearly about what you built, why it matters, and the key decisions you made..."
                              />
                            )}

                            {blk.type === 'heading' && (
                              <div className="flex gap-2">
                                <Select
                                  className="w-24 shrink-0"
                                  value={blk.level}
                                  onChange={(e) => updateBlock(secIdx, blkIdx, { ...blk, level: Number(e.target.value) })}
                                >
                                  <option value={2}>H2</option>
                                  <option value={3}>H3</option>
                                </Select>
                                <TextInput
                                  value={blk.text}
                                  onChange={(e) => updateBlock(secIdx, blkIdx, { ...blk, text: e.target.value })}
                                  placeholder="Subheading text"
                                />
                              </div>
                            )}

                            {blk.type === 'list' && (
                              <div className="space-y-2">
                                <TextArea
                                  rows={4}
                                  value={(blk.items || []).join('\n')}
                                  onChange={(e) => updateBlock(secIdx, blkIdx, {
                                    ...blk,
                                    items: e.target.value.split('\n'),
                                  })}
                                  placeholder="One list item per line (press Enter for the next bullet)"
                                />
                                <label className="inline-flex items-center gap-2 text-[12px] text-zinc-500 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(blk.ordered)}
                                    onChange={(e) => updateBlock(secIdx, blkIdx, { ...blk, ordered: e.target.checked })}
                                    className="accent-zinc-900 dark:accent-zinc-100"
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
                                    onChange={(e) => updateBlock(secIdx, blkIdx, { ...blk, filename: e.target.value })}
                                  />
                                  <TextInput
                                    mono
                                    placeholder="Language (e.g. javascript, python)"
                                    value={blk.language}
                                    onChange={(e) => updateBlock(secIdx, blkIdx, { ...blk, language: e.target.value })}
                                  />
                                </div>
                                <TextArea
                                  mono
                                  rows={7}
                                  value={blk.code}
                                  onChange={(e) => updateBlock(secIdx, blkIdx, { ...blk, code: e.target.value })}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Tab') {
                                      e.preventDefault();
                                      const start = e.currentTarget.selectionStart;
                                      const end = e.currentTarget.selectionEnd;
                                      const val = blk.code || '';
                                      const nextCode = val.slice(0, start) + '  ' + val.slice(end);
                                      updateBlock(secIdx, blkIdx, { ...blk, code: nextCode });
                                      window.requestAnimationFrame(() => {
                                        e.target.selectionStart = e.target.selectionEnd = start + 2;
                                      });
                                    }
                                  }}
                                  placeholder="Paste or type code snippet (Tab inserts 2 spaces)..."
                                />
                              </div>
                            )}

                            {blk.type === 'image' && (
                              <div className="space-y-2">
                                <ImageUploader
                                  value={blk.src}
                                  maxDim={1120}
                                  maxChars={220000}
                                  onChange={(url) => updateBlock(secIdx, blkIdx, { ...blk, src: url })}
                                />
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <TextInput
                                    placeholder="Alt text"
                                    value={blk.alt}
                                    onChange={(e) => updateBlock(secIdx, blkIdx, { ...blk, alt: e.target.value })}
                                  />
                                  <TextInput
                                    placeholder="Caption (optional)"
                                    value={blk.caption || ''}
                                    onChange={(e) => updateBlock(secIdx, blkIdx, { ...blk, caption: e.target.value })}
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
                          {[
                            { type: 'paragraph', label: 'Paragraph', icon: AlignLeft },
                            { type: 'heading', label: 'Heading', icon: Heading2 },
                            { type: 'list', label: 'List', icon: ListIcon },
                            { type: 'code', label: 'Code', icon: Code2 },
                            { type: 'image', label: 'Image', icon: ImageIcon },
                          ].map((b) => {
                            const Icon = b.icon;
                            return (
                              <button
                                key={b.type}
                                type="button"
                                onClick={() => addBlock(secIdx, b.type)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101219] text-[12px] font-medium text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors cursor-pointer"
                              >
                                <Icon className="w-3.5 h-3.5"/>
                                <span>{b.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <SecondaryButton onClick={addSection}>
                  <Plus className="w-4 h-4"/>
                  <span>Add Another Section</span>
                </SecondaryButton>
                <span className="font-mono text-xs text-zinc-500 tabular-nums">
                  {totalWords} word{totalWords === 1 ? '' : 's'} total
                </span>
              </div>
            </div>
          )}
        </SectionCard>
      </div>);
    }
    // =========================================================================
    // PROJECTS LIST VIEW
    // =========================================================================
    return (<div className="space-y-6">
      <TabHeader kicker="Selected Work" title="Projects & Case Studies" description="Edit cover images, Bento featured slots, links, screenshots, and full blog-style case studies." action={<>
            {cmsProjects.length > 0 && (
              <SecondaryButton onClick={syncAllProjectReadmes} disabled={syncingAllReadmes || readmeSyncingId !== null}>
                {syncingAllReadmes ? <Loader2 className="w-4 h-4 animate-spin"/> : <FileText className="w-4 h-4"/>}
                <span>{syncingAllReadmes ? 'Syncing All...' : 'Sync All READMEs'}</span>
              </SecondaryButton>
            )}
            <SecondaryButton onClick={() => setGhOpen(!ghOpen)}>
              <Github className="w-4 h-4"/>
              <span>Import GitHub</span>
            </SecondaryButton>
            <PrimaryButton onClick={createNewProject}>
              <Plus className="w-4 h-4"/>
              <span>New Project</span>
            </PrimaryButton>
          </>}/>

      {/* GitHub Importer Drawer */}
      {ghOpen && (<SectionCard title="Import from GitHub" description="Paste a repository URL to import a single project, or a GitHub username to browse public repos." action={<button type="button" onClick={() => setGhOpen(false)} className="p-1.5 rounded-lg text-zinc-400 hover:text-[#101218] dark:hover:text-white cursor-pointer">
              <X className="w-4 h-4"/>
            </button>}>
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <TextInput mono value={ghInput} onChange={(e) => setGhInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleGitHubImport()} placeholder="https://github.com/user/repo  or  harshna044"/>
              <PrimaryButton onClick={handleGitHubImport} disabled={ghLoading}>
                {ghLoading ? (<Loader2 className="w-4 h-4 animate-spin"/>) : (<Download className="w-4 h-4"/>)}
                <span>Fetch</span>
              </PrimaryButton>
            </div>
            {ghError && (<p className="text-[12.5px] text-red-600 dark:text-red-400">{ghError}</p>)}
            {ghRepos.length > 0 && (<div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pt-2">
                {ghRepos.map((r) => {
                    const isImporting = ghImportingId === (r.id || r.name);
                    return (<button key={r.id || r.name} type="button" disabled={ghImportingId !== null} onClick={() => importRepoFromList(r)} className="text-left p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#141722] hover:border-blue-500/60 transition-colors cursor-pointer disabled:opacity-60">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-mono text-[13px] font-semibold text-[#101218] dark:text-[#F4F5F8] truncate">
                            {r.name}
                          </div>
                          {isImporting ? (<Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin shrink-0"/>) : (r.language ? (<span className="font-mono text-[10.5px] text-blue-600 dark:text-blue-400 shrink-0">
                              {r.language}
                            </span>) : null)}
                        </div>
                        <p className="text-[12px] text-zinc-500 line-clamp-1 mt-0.5">
                          {r.description || 'No description'}
                        </p>
                      </button>);
                })}
              </div>)}
          </div>
        </SectionCard>)}

      {/* Project Grid */}
      {cmsProjects.length === 0 ? (<SectionCard>
          <div className="py-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141722] flex items-center justify-center mx-auto text-zinc-400 dark:text-zinc-500">
              <ImageIcon className="w-5 h-5"/>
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
                <Github className="w-4 h-4"/>
                <span>Import GitHub</span>
              </SecondaryButton>
              <PrimaryButton onClick={createNewProject}>
                <Plus className="w-4 h-4"/>
                <span>New Project</span>
              </PrimaryButton>
            </div>
          </div>
        </SectionCard>) : (<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cmsProjects.map((project, cmsIndex) => {
                const slug = project.slug || getProjectSlug(project);
                const sectionsCount = project.sections?.length || 0;
                const dateLabel = resolveProjectDisplayDate(project);
                return (<div key={project.id} className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#101219] overflow-hidden flex flex-col hover:border-blue-500/40 transition-colors">
                <div className="aspect-video bg-zinc-100 dark:bg-[#141722] relative overflow-hidden">
                  {project.thumbnailUrl ? (<img src={project.thumbnailUrl} alt={project.coverAlt || project.title} className="w-full h-full object-cover"/>) : (<div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-zinc-600">
                      <ImageIcon className="w-8 h-8"/>
                    </div>)}
                  {project.featured && (<span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-mono text-[11px] font-medium shadow">
                      <Star className="w-3 h-3 fill-current"/>
                      <span>Featured</span>
                    </span>)}
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div className="min-w-0">
                    <h3 className="font-display text-[16px] font-bold text-[#101218] dark:text-[#F4F5F8] truncate">
                      {project.title}
                    </h3>
                    <div className="font-mono text-[11.5px] text-zinc-500 mt-0.5 truncate">
                      {[
                        dateLabel,
                        sectionsCount > 0 ? `${sectionsCount} section${sectionsCount === 1 ? '' : 's'}` : '',
                    ]
                        .filter(Boolean)
                        .join(' · ') || `/projects/${slug}`}
                    </div>
                  </div>

                  <p className="text-[13px] text-zinc-600 dark:text-zinc-400 line-clamp-2 mt-2 flex-1">
                    {project.shortDescription}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-zinc-200/70 dark:border-zinc-800/70">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <PrimaryButton onClick={() => setEditingId(project.id)} className="px-3 py-1.5 text-[12.5px]">
                        Edit Post
                      </PrimaryButton>
                      <button
                        type="button"
                        disabled={readmeSyncingId === project.id || syncingAllReadmes}
                        onClick={() => syncProjectReadme(project)}
                        title="Fetch README.md from GitHub for this project"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141722] hover:border-blue-500/50 text-[12px] font-medium text-zinc-700 dark:text-zinc-300 hover:text-[#101218] dark:hover:text-white transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                      >
                        {readmeSyncingId === project.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin"/>
                        ) : (
                          <Download className="w-3.5 h-3.5"/>
                        )}
                        <span>{readmeSyncingId === project.id ? 'Syncing...' : 'Sync README.md'}</span>
                      </button>
                      <a href={`/#/projects/${slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-[12.5px] text-zinc-600 dark:text-zinc-400 hover:text-[#101218] dark:hover:text-white transition-colors" title="Open live case study">
                        <ExternalLink className="w-3.5 h-3.5"/>
                      </a>
                    </div>

                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveProject(cmsIndex, -1)} disabled={cmsIndex === 0} className="p-1.5 rounded-lg text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer" title="Move up">
                        <ArrowUp className="w-3.5 h-3.5"/>
                      </button>
                      <button type="button" onClick={() => moveProject(cmsIndex, 1)} disabled={cmsIndex === cmsProjects.length - 1} className="p-1.5 rounded-lg text-zinc-500 hover:text-[#101218] dark:hover:text-white disabled:opacity-30 cursor-pointer" title="Move down">
                        <ArrowDown className="w-3.5 h-3.5"/>
                      </button>
                      <button type="button" onClick={() => deleteProject(project.id)} className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 cursor-pointer" title="Delete project">
                        <Trash2 className="w-3.5 h-3.5"/>
                      </button>
                    </div>
                  </div>

                  {urlPromptId === project.id && (
                    <div className="mt-3 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#141722] space-y-2">
                      <TextInput
                        mono
                        value={urlPromptValue}
                        onChange={(e) => setUrlPromptValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && syncProjectReadme(project, urlPromptValue)}
                        placeholder="https://github.com/owner/repo"
                      />
                      <div className="flex items-center gap-2">
                        <PrimaryButton
                          disabled={readmeSyncingId === project.id}
                          onClick={() => syncProjectReadme(project, urlPromptValue)}
                          className="px-3 py-1 text-[12px]"
                        >
                          Fetch README
                        </PrimaryButton>
                        <SecondaryButton
                          onClick={() => setUrlPromptId(null)}
                          className="px-3 py-1 text-[12px]"
                        >
                          Cancel
                        </SecondaryButton>
                      </div>
                    </div>
                  )}

                  {readmeStatusById[project.id]?.message && (
                    <p className={`mt-2 text-[11.5px] font-mono leading-snug ${readmeStatusById[project.id].ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {readmeStatusById[project.id].message}
                    </p>
                  )}
                </div>
              </div>);
            })}
        </div>)}
    </div>);
};
