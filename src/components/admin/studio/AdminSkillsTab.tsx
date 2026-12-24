import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Search,
  Upload,
  X,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { PortfolioData, SkillCategory, SkillItem } from '../../../types/portfolio';
import { SkillLogo } from '../../../utils/skillLogos';
import { PRESET_SKILLS_LIBRARY, PRESET_CATEGORIES } from '../../../utils/presetSkills';
import {
  SectionCard,
  TabHeader,
  TextInput,
  Select,
  PrimaryButton,
  SecondaryButton,
  readImageAsDataUrl,
} from './ui';

interface AdminSkillsTabProps {
  data: PortfolioData;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
}

const GROUP_OPTIONS: Array<'' | 'Frontend' | 'Backend' | 'Database' | 'Tools'> = [
  '',
  'Frontend',
  'Backend',
  'Database',
  'Tools',
];

export const AdminSkillsTab: React.FC<AdminSkillsTabProps> = ({ data, onChange }) => {
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<SkillCategory>('Web Development');
  const [newGroup, setNewGroup] = useState<'' | 'Frontend' | 'Backend' | 'Database' | 'Tools'>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [presetFilter, setPresetFilter] = useState<string>('All');
  const uploadTargetRef = useRef<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const skills = data.skills || [];

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return skills;
    return skills.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q) ||
        (s.groupOverride || '').toLowerCase().includes(q)
    );
  }, [skills, searchQuery]);

  const existingNamesLower = useMemo(
    () => new Set(skills.map((s) => s.name.toLowerCase().trim())),
    [skills]
  );

  const availablePresets = useMemo(() => {
    return PRESET_SKILLS_LIBRARY.filter((p) => {
      if (existingNamesLower.has(p.name.toLowerCase().trim())) return false;
      if (presetFilter !== 'All' && p.category !== presetFilter) return false;
      return true;
    });
  }, [existingNamesLower, presetFilter]);

  const addSkill = (
    name: string,
    category: SkillCategory = 'Other Technologies',
    groupOverride?: 'Frontend' | 'Backend' | 'Database' | 'Tools'
  ) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onChange((prev) => {
      const current = prev.skills || [];
      if (current.some((s) => s.name.toLowerCase().trim() === trimmed.toLowerCase())) {
        return prev;
      }
      const nextSkill: SkillItem = {
        id: `sk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        category,
        proficiency: 'Proficient',
        groupOverride: groupOverride || undefined,
        order: current.length + 1,
      };
      return {
        ...prev,
        skills: [...current, nextSkill],
      };
    });
  };

  const handleAddForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addSkill(newName, newCategory, newGroup || undefined);
    setNewName('');
    setNewGroup('');
  };

  const updateSkill = (id: string, patch: Partial<SkillItem>) => {
    onChange((prev) => ({
      ...prev,
      skills: (prev.skills || []).map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteSkill = (id: string) => {
    onChange((prev) => {
      const target = (prev.skills || []).find((s) => s.id === id);
      const nextSkills = (prev.skills || []).filter((s) => s.id !== id);
      const nextCats = (prev.skillCategories || [])
        .map((c) => ({
          ...c,
          items: (c.items || []).filter(
            (it) => it.toLowerCase().trim() !== (target?.name || '').toLowerCase().trim()
          ),
        }))
        .filter((c) => c.items.length > 0);
      return {
        ...prev,
        skills: nextSkills,
        skillCategories: nextCats,
      };
    });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = uploadTargetRef.current;
    e.target.value = '';
    if (!file || !targetId) return;
    const dataUrl = await readImageAsDataUrl(file, 256);
    if (dataUrl) {
      updateSkill(targetId, { logoUrl: dataUrl });
    }
    uploadTargetRef.current = null;
  };

  return (
    <div className="space-y-6">
      <TabHeader
        kicker="Tech Stack"
        title="Skills & Logos"
        description="Manage technologies shown on the Home page. Use the Home Group selector to explicitly place any skill into Frontend, Backend, Database, or Tools."
      />

      <input
        ref={fileRef}
        type="file"
        accept="image/*,.svg"
        onChange={handleLogoUpload}
        className="hidden"
      />

      {/* Add New Skill */}
      <SectionCard title="Add a Skill">
        <form onSubmit={handleAddForm} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <TextInput
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. PyTorch, GraphQL, Docker..."
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as SkillCategory)}
            >
              {PRESET_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select
              value={newGroup}
              onChange={(e) => setNewGroup(e.target.value as any)}
            >
              <option value="">Auto group</option>
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Database">Database</option>
              <option value="Tools">Tools</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <PrimaryButton type="submit" className="w-full h-full">
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </PrimaryButton>
          </div>
        </form>
      </SectionCard>

      {/* Current Skills List */}
      <SectionCard
        title={`Your Skills (${skills.length})`}
        description="Upload custom SVG/PNG icons or override which Home section group each skill appears under."
        action={
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <TextInput
              className="pl-9 py-2 text-[13px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter skills..."
            />
          </div>
        }
      >
        {filteredSkills.length === 0 ? (
          <p className="text-[13.5px] text-zinc-500 text-center py-8">
            No matching skills found.
          </p>
        ) : (
          <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
            {filteredSkills.map((sk) => (
              <div
                key={sk.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-50 dark:bg-[#141722] flex items-center justify-center shrink-0">
                    <SkillLogo name={sk.name} logoUrl={sk.logoUrl} className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <input
                      value={sk.name}
                      onChange={(e) => updateSkill(sk.id, { name: e.target.value })}
                      className="w-full bg-transparent text-[14px] font-medium text-[#101218] dark:text-[#F4F5F8] focus:outline-none focus:text-blue-600 dark:focus:text-blue-400"
                    />
                    <div className="text-[11.5px] font-mono text-zinc-500 truncate">
                      {sk.logoUrl ? 'Custom logo uploaded' : sk.category}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Select
                    aria-label="Category"
                    value={sk.category || 'Other Technologies'}
                    onChange={(e) =>
                      updateSkill(sk.id, { category: e.target.value as SkillCategory })
                    }
                    className="w-44 py-1.5 text-[12.5px]"
                  >
                    {PRESET_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="Cloud & DevOps">Cloud & DevOps</option>
                    <option value="Core CS & Systems">Core CS & Systems</option>
                  </Select>

                  <Select
                    aria-label="Home group"
                    value={sk.groupOverride || ''}
                    onChange={(e) =>
                      updateSkill(sk.id, {
                        groupOverride: (e.target.value || undefined) as any,
                      })
                    }
                    className="w-32 py-1.5 text-[12.5px]"
                    title="Override Home Skills group"
                  >
                    {GROUP_OPTIONS.map((g) => (
                      <option key={g || 'auto'} value={g}>
                        {g ? `Group: ${g}` : 'Auto group'}
                      </option>
                    ))}
                  </Select>

                  <SecondaryButton
                    onClick={() => {
                      uploadTargetRef.current = sk.id;
                      fileRef.current?.click();
                    }}
                    className="py-1.5 px-2.5 text-[12px]"
                    title="Upload custom icon"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Logo</span>
                  </SecondaryButton>

                  {sk.logoUrl && (
                    <button
                      type="button"
                      onClick={() => updateSkill(sk.id, { logoUrl: undefined })}
                      title="Revert to built-in icon"
                      className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-amber-500 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteSkill(sk.id)}
                    title="Remove skill"
                    className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-red-500 hover:border-red-500/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Preset Library Quick-Add */}
      <SectionCard
        title="Quick-Add Library"
        description="One-click add popular technologies with built-in crisp vector logos."
        action={
          <Select
            value={presetFilter}
            onChange={(e) => setPresetFilter(e.target.value)}
            className="w-48 py-1.5 text-[12.5px]"
          >
            <option value="All">All categories</option>
            {PRESET_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        }
      >
        {availablePresets.length === 0 ? (
          <div className="flex items-center gap-2 text-[13px] text-zinc-500">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span>All preset skills in this category are already added!</span>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {availablePresets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() =>
                  addSkill(preset.name, preset.category as SkillCategory)
                }
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-50/70 dark:bg-[#141722] hover:border-blue-500/60 hover:text-blue-600 dark:hover:text-blue-400 text-[13px] font-medium text-[#101218] dark:text-[#F4F5F8] transition-colors cursor-pointer"
              >
                <SkillLogo name={preset.name} className="w-4 h-4" />
                <span>{preset.name}</span>
                <Plus className="w-3.5 h-3.5 text-zinc-400" />
              </button>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
};
