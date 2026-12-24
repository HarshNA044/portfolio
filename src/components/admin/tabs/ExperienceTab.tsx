import React, { useState } from 'react';
import { ExperienceItem } from '../../../types/portfolio';
import { Plus, Trash2, ArrowUp, ArrowDown, Edit3, X, Eye, EyeOff, Briefcase, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { MediaUploader } from '../../common/MediaUploader';
import { getEntityMonogram } from '../../../utils/monogram';

interface ExperienceTabProps {
  experience: ExperienceItem[];
  onChange: (updated: ExperienceItem[]) => void;
}

export const ExperienceTab: React.FC<ExperienceTabProps> = ({ experience, onChange }) => {
  const [editingItem, setEditingItem] = useState<ExperienceItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newResp, setNewResp] = useState('');
  const [newAch, setNewAch] = useState('');
  const [newTech, setNewTech] = useState('');

  const handleAddNew = () => {
    const newItem: ExperienceItem = {
      id: `exp-${Date.now()}`,
      organization: 'Company or Lab Name',
      role: 'Software Engineer',
      startDate: 'November 2024',
      endDate: 'Present',
      location: 'New Delhi, India',
      employmentType: 'Full-time',
      description: 'Key technical focus and team mission.',
      responsibilities: ['Engineered scalable web applications', 'Optimized workflow and user engagement'],
      achievements: [],
      technologies: ['React', 'TypeScript', 'Node.js'],
      visible: true,
      order: experience.length + 1
    };
    setEditingItem(newItem);
  };

  const handleSaveEdit = () => {
    if (!editingItem || !editingItem.organization.trim()) return;
    const exists = experience.some((e) => e.id === editingItem.id);
    if (exists) {
      onChange(experience.map((e) => (e.id === editingItem.id ? editingItem : e)));
    } else {
      onChange([...experience, editingItem]);
    }
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    onChange(experience.filter((e) => e.id !== id));
    setDeleteId(null);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= experience.length) return;
    const items = [...experience];
    const temp = items[index];
    items[index] = items[newIdx];
    items[newIdx] = temp;
    items.forEach((item, idx) => {
      item.order = idx + 1;
    });
    onChange(items);
  };

  const handleToggleVisible = (id: string) => {
    onChange(experience.map((e) => (e.id === id ? { ...e, visible: e.visible === false ? true : false } : e)));
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-['Space_Grotesk']">
            Experience Management
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Maintain industry internships, company roles, research, and technical positions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddNew}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Experience</span>
        </button>
      </div>

      {/* Editor Modal */}
      {editingItem && (
        <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-indigo-500/40 shadow-2xl space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <h3 className="text-base font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-400" />
              <span>{editingItem.organization ? `Edit: ${editingItem.organization}` : 'New Experience Entry'}</span>
            </h3>
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Organization / Company *
              </label>
              <input
                type="text"
                required
                value={editingItem.organization}
                onChange={(e) => setEditingItem({ ...editingItem, organization: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Role / Title *
              </label>
              <input
                type="text"
                required
                value={editingItem.role}
                onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Start Date (e.g. November 2024)
              </label>
              <input
                type="text"
                value={editingItem.startDate}
                onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                End Date (e.g. Present or September 2025)
              </label>
              <input
                type="text"
                value={editingItem.endDate}
                onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Employment Type
              </label>
              <input
                type="text"
                value={editingItem.employmentType || ''}
                onChange={(e) => setEditingItem({ ...editingItem, employmentType: e.target.value })}
                placeholder="e.g. Part-time, Internship, Full-time"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Location
              </label>
              <input
                type="text"
                value={editingItem.location || ''}
                onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
                placeholder="e.g. New Delhi, India or Remote"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Role Summary
              </label>
              <textarea
                rows={2}
                value={editingItem.description}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                placeholder="Overview of scope and impact..."
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          </div>

          {/* Logo Management with Live Monogram Preview */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-200 font-mono flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Company / Organization Logo &amp; Monogram Preview</span>
                </label>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Upload an image logo or paste a direct image URL. If no logo is uploaded, the website automatically displays the organization letters monogram.
                </p>
              </div>

              {/* Live Preview Box */}
              <div className="flex flex-col items-center gap-1 shrink-0">
                <div className="w-14 h-14 rounded-xl border border-zinc-700 bg-zinc-900 overflow-hidden flex items-center justify-center shadow-md">
                  {editingItem.logoUrl ? (
                    <img
                      src={editingItem.logoUrl}
                      alt="Logo preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#2563EB] text-white font-bold font-mono text-base flex items-center justify-center">
                      {getEntityMonogram(editingItem.organization, 'EXP')}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-zinc-500 font-mono">
                  {editingItem.logoUrl ? 'Custom Logo' : 'Auto Monogram'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-900">
              <div>
                <label className="text-[11px] font-semibold text-zinc-400 font-mono flex items-center gap-1 mb-1">
                  <LinkIcon className="w-3 h-3 text-indigo-400" /> Direct Logo URL
                </label>
                <input
                  type="text"
                  value={editingItem.logoUrl || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, logoUrl: e.target.value })}
                  placeholder="https://... or upload below"
                  className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <MediaUploader
                  label="Upload Logo File"
                  category="logo"
                  currentUrl={editingItem.logoUrl}
                  onUploaded={(url) => setEditingItem({ ...editingItem, logoUrl: url })}
                  onRemove={() => setEditingItem({ ...editingItem, logoUrl: '' })}
                />
              </div>
            </div>
          </div>

          {/* Responsibilities */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-zinc-300 font-mono block">
              Key Responsibilities &amp; Contributions
            </label>
            <div className="space-y-2">
              {(editingItem.responsibilities || []).map((resp, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3 text-xs text-zinc-300"
                >
                  <span>{resp}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingItem({
                        ...editingItem,
                        responsibilities: editingItem.responsibilities.filter((_, i) => i !== idx)
                      })
                    }
                    className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newResp}
                onChange={(e) => setNewResp(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newResp.trim()) {
                      setEditingItem({
                        ...editingItem,
                        responsibilities: [...(editingItem.responsibilities || []), newResp.trim()]
                      });
                      setNewResp('');
                    }
                  }
                }}
                placeholder="Add bullet point..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (newResp.trim()) {
                    setEditingItem({
                      ...editingItem,
                      responsibilities: [...(editingItem.responsibilities || []), newResp.trim()]
                    });
                    setNewResp('');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Technologies */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-zinc-300 font-mono block">
              Core Technologies &amp; Tools
            </label>
            <div className="flex flex-wrap gap-2">
              {(editingItem.technologies || []).map((tech, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300"
                >
                  <span>{tech}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingItem({
                        ...editingItem,
                        technologies: editingItem.technologies.filter((_, i) => i !== idx)
                      })
                    }
                    className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTech}
                onChange={(e) => setNewTech(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newTech.trim()) {
                      setEditingItem({
                        ...editingItem,
                        technologies: [...(editingItem.technologies || []), newTech.trim()]
                      });
                      setNewTech('');
                    }
                  }
                }}
                placeholder="Add tool/tech (e.g. React, Python, Docker)..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (newTech.trim()) {
                    setEditingItem({
                      ...editingItem,
                      technologies: [...(editingItem.technologies || []), newTech.trim()]
                    });
                    setNewTech('');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="px-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveEdit}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 cursor-pointer"
            >
              Save Experience Entry
            </button>
          </div>
        </div>
      )}

      {/* List of Experience Entries */}
      <div className="space-y-3">
        {experience.map((item, idx) => {
          const monogram = getEntityMonogram(item.organization, 'EXP');

          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl bg-zinc-900/60 border ${
                item.visible === false ? 'border-zinc-800/40 opacity-50' : 'border-zinc-800'
              } flex items-center justify-between gap-4`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, 'up')}
                    className="p-1 rounded bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === experience.length - 1}
                    onClick={() => handleMove(idx, 'down')}
                    className="p-1 rounded bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </div>

                {/* Logo or Monogram in Item row */}
                <div className="w-11 h-11 rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden shrink-0 flex items-center justify-center">
                  {item.logoUrl ? (
                    <img src={item.logoUrl} alt={item.organization} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-mono font-bold text-xs text-[#60A5FA]">
                      {monogram}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white truncate">
                      {item.role}
                    </h4>
                    <span className="text-xs text-indigo-400 font-medium truncate">
                      @ {item.organization}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-400 truncate mt-0.5">
                    {item.startDate} — {item.endDate || 'Present'} · {item.employmentType || 'Role'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleVisible(item.id)}
                  className={`p-2 rounded-xl transition-colors cursor-pointer ${
                    item.visible === false
                      ? 'bg-zinc-950 text-zinc-600 hover:text-zinc-400'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white'
                  }`}
                  title={item.visible === false ? 'Hidden on portfolio (click to show)' : 'Visible on portfolio'}
                >
                  {item.visible === false ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingItem({ ...item })}
                  className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                  title="Edit"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(item.id)}
                  className="p-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 hover:text-rose-200 transition-colors cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Delete Experience Entry"
        message="Are you sure you want to delete this experience record? This cannot be undone."
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
