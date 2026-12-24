import React, { useState } from 'react';
import { SkillItem, SkillCategory } from '../../../types/portfolio';
import { Plus, Trash2, Edit3, X, Cpu, Search, Check } from 'lucide-react';
import { ConfirmDialog } from '../../common/ConfirmDialog';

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

  const filtered = skills.filter((skill) => {
    const matchesCategory = selectedCategory === 'All' || skill.category === selectedCategory;
    const matchesSearch = skill.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-['Space_Grotesk']">
            Skills & Technologies
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Organize technologies, programming languages, and tools into transparent categories.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddNew}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {/* Editor Modal */}
      {editingItem && (
        <div className="p-6 rounded-3xl bg-zinc-900 border border-indigo-500/40 shadow-2xl space-y-4 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-sm font-bold text-white font-['Space_Grotesk']">
              {editingItem.name ? `Edit: ${editingItem.name}` : 'New Skill Entry'}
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

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Proficiency Level (Optional)
              </label>
              <select
                value={editingItem.proficiency || 'Proficient'}
                onChange={(e) => setEditingItem({ ...editingItem, proficiency: e.target.value as any })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Expert">Expert</option>
                <option value="Advanced">Advanced</option>
                <option value="Proficient">Proficient</option>
                <option value="Familiar">Familiar</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Years of Experience (Optional)
              </label>
              <input
                type="text"
                value={editingItem.yearsExperience || ''}
                onChange={(e) => setEditingItem({ ...editingItem, yearsExperience: e.target.value })}
                placeholder="e.g. 3 years"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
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
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">
                {skill.name}
              </div>
              <div className="text-[11px] text-zinc-500 truncate font-mono">
                {skill.category}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setEditingItem({ ...skill })}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white"
                title="Edit"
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
