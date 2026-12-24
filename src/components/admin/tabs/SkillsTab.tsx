import React, { useState } from 'react';
import { SkillItem, SkillCategory } from '../../../types/portfolio';
import { Plus, Trash2, Edit3, X, Search, Check, Upload, Image as ImageIcon, BookOpen } from 'lucide-react';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { SkillLogo, hasBuiltInLogo } from '../../../utils/skillLogos';
import { PRESET_SKILLS_LIBRARY, PRESET_CATEGORIES } from '../../../utils/presetSkills';

interface SkillsTabProps {
  skills: SkillItem[];
  onChange: (updated: SkillItem[]) => void;
}

const CATEGORIES: SkillCategory[] = [
  'Programming Languages',
  'Web Development',
  'AI / Machine Learning',
  'Databases',
  'Cloud & DevOps',
  'Developer Tools',
  'Core CS & Systems',
  'Other Technologies'
];

export const SkillsTab: React.FC<SkillsTabProps> = ({ skills, onChange }) => {
  const [editingItem, setEditingItem] = useState<SkillItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showPresetLibrary, setShowPresetLibrary] = useState<boolean>(false);
  const [presetSearch, setPresetSearch] = useState<string>('');

  const handleAddNew = () => {
    const newItem: SkillItem = {
      id: `sk-${Date.now()}`,
      name: '',
      category: 'Programming Languages',
      proficiency: 'Proficient',
      order: skills.length + 1
    };
    setEditingItem(newItem);
  };

  const handleSaveEdit = () => {
    if (!editingItem || !editingItem.name.trim()) return;
    const exists = skills.some((s) => s.id === editingItem.id);
    if (exists) {
      onChange(skills.map((s) => (s.id === editingItem.id ? editingItem : s)));
    } else {
      onChange([...skills, editingItem]);
    }
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    onChange(skills.filter((s) => s.id !== id));
    setDeleteId(null);
  };

  const handleAddPreset = (presetName: string, presetCategory: string) => {
    if (skills.some((s) => s.name.toLowerCase() === presetName.toLowerCase())) return;
    const newSkill: SkillItem = {
      id: `sk-${Date.now()}-${presetName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      name: presetName,
      category: (CATEGORIES.includes(presetCategory as any) ? presetCategory : 'Other Technologies') as SkillCategory,
      proficiency: 'Proficient',
      order: skills.length + 1
    };
    onChange([...skills, newSkill]);
  };

  const handleLogoFileUpload = (file: File) => {
    if (!file || !editingItem) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setEditingItem({ ...editingItem, logoUrl: base64 });
    };
    reader.readAsDataURL(file);
  };

  const filtered = skills.filter((skill) => {
    const matchesCategory = selectedCategory === 'All' || skill.category === selectedCategory;
    const matchesSearch = skill.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-['Space_Grotesk']">
            Skills &amp; Technologies
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Organize technologies with matching logos that display on your profile.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPresetLibrary(!showPresetLibrary)}
            className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{showPresetLibrary ? 'Hide Presets' : 'Preset Library'}</span>
          </button>
          <button
            type="button"
            onClick={handleAddNew}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Skill</span>
          </button>
        </div>
      </div>

      {/* Preset Library Tray */}
      {showPresetLibrary && (
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h4 className="text-xs font-bold text-zinc-300 font-mono uppercase tracking-wider">
              Quick Add From Preset Library
            </h4>
            <div className="relative w-full sm:w-48">
              <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={presetSearch}
                onChange={(e) => setPresetSearch(e.target.value)}
                placeholder="Search..."
                className="w-full pl-7 pr-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto">
            {PRESET_SKILLS_LIBRARY.filter((p) =>
              !presetSearch.trim() || p.name.toLowerCase().includes(presetSearch.toLowerCase())
            ).map((p) => {
              const alreadyAdded = skills.some((s) => s.name.toLowerCase() === p.name.toLowerCase());
              return (
                <div
                  key={`${p.category}-${p.name}`}
                  className="p-2 rounded-xl bg-zinc-950 border border-zinc-800/80 flex items-center justify-between gap-1.5 text-xs text-white"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <SkillLogo name={p.name} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{p.name}</span>
                  </div>
                  {alreadyAdded ? (
                    <span className="text-[10px] text-emerald-400 font-semibold">✓</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddPreset(p.name, p.category)}
                      className="px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-indigo-600 text-[10px] text-white font-medium"
                    >
                      +
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Editor Modal */}
      {editingItem && (
        <div className="p-6 rounded-3xl bg-zinc-900 border border-indigo-500/40 shadow-2xl space-y-4 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-sm font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <SkillLogo name={editingItem.name} logoUrl={editingItem.logoUrl} className="w-5 h-5 shrink-0" />
              <span>{editingItem.name ? `Edit: ${editingItem.name}` : 'New Skill Entry'}</span>
            </h3>
            <button
              onClick={() => setEditingItem(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Technology / Skill Name *
              </label>
              <input
                type="text"
                required
                value={editingItem.name}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                placeholder="e.g. Python, Docker, PyTorch"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                autoFocus
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Category
              </label>
              <select
                value={editingItem.category}
                onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value as SkillCategory })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Logo Upload Section */}
            <div className="sm:col-span-2 p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-2">
                Custom Skill Logo (Optional)
              </label>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center shrink-0">
                  <SkillLogo name={editingItem.name} logoUrl={editingItem.logoUrl} className="w-9 h-9" />
                </div>
                <div className="flex-1 space-y-2 w-full">
                  <input
                    type="file"
                    id="skillTabFileInput"
                    accept="image/*,.svg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleLogoFileUpload(file);
                    }}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor="skillTabFileInput"
                      className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Logo File (SVG, PNG, JPG)</span>
                    </label>
                    {editingItem.logoUrl && (
                      <button
                        type="button"
                        onClick={() => setEditingItem({ ...editingItem, logoUrl: undefined })}
                        className="text-xs text-rose-400 hover:text-rose-300"
                      >
                        Remove Custom Logo
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={editingItem.logoUrl || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, logoUrl: e.target.value })}
                    placeholder="Or paste image URL: https://.../logo.png"
                    className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="px-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-medium text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveEdit}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30"
            >
              Save Skill
            </button>
          </div>
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search skills by name..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full sm:w-56 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 focus:outline-none"
        >
          <option value="All">All Categories ({skills.length})</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Skills Grid List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((skill) => (
          <div
            key={skill.id}
            className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <SkillLogo name={skill.name} logoUrl={skill.logoUrl} className="w-5 h-5 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white truncate">
                  {skill.name}
                </div>
                <div className="text-[11px] text-zinc-500 truncate font-mono">
                  {skill.category}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setEditingItem({ ...skill })}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white"
                title="Edit / Change Logo"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(skill.id)}
                className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 hover:text-rose-200"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Delete Skill"
        message="Are you sure you want to remove this skill? You can re-add it or parse it anytime from a resume."
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
