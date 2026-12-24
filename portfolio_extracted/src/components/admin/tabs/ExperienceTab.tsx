import React, { useState } from 'react';
import { ExperienceItem } from '../../../types/portfolio';
import { Plus, Trash2, ArrowUp, ArrowDown, Edit3, X, Eye, EyeOff, Briefcase } from 'lucide-react';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { MediaUploader } from '../../common/MediaUploader';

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
      role: 'Software Engineer Intern',
      startDate: 'May 2024',
      endDate: 'Aug 2024',
      location: 'San Francisco, CA',
      employmentType: 'Full-time Internship',
      description: 'Key technical focus and team mission.',
      responsibilities: ['Engineered core microservices', 'Reduced latency by 25%'],
      achievements: [],
      technologies: ['Go', 'Docker', 'Kubernetes'],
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
            Maintain industry internships, systems lab research, and technical positions.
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
              onClick={() => setEditingItem(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white"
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
                Start Date (e.g. May 2024)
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
                End Date (e.g. Aug 2024 or Present)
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
                placeholder="e.g. Full-time Internship, Research Assistant"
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
                placeholder="e.g. San Francisco, CA"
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
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          </div>

          {/* Logo Uploader */}
          <div>
            <MediaUploader
              label="Organization Logo"
              category="logo"
              currentUrl={editingItem.logoUrl}
              onUploaded={(url) => setEditingItem({ ...editingItem, logoUrl: url })}
              onRemove={() => setEditingItem({ ...editingItem, logoUrl: '' })}
            />
          </div>

          {/* Responsibilities */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-zinc-300 font-mono block">
              Key Responsibilities & Contributions
            </label>
            <div className="space-y-2">
              {editingItem.responsibilities.map((resp, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3 text-xs text-zinc-300"
                >
                  <span>{resp}</span>
                  <button
                    type="button"
                    onClick={() => setEditingItem({
                      ...editingItem,
                      responsibilities: editingItem.responsibilities.filter((_, i) => i !== idx)
                    })}
                    className="text-zinc-500 hover:text-rose-400"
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
                      setEditingItem({ ...editingItem, responsibilities: [...editingItem.responsibilities, newResp.trim()] });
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
                    setEditingItem({ ...editingItem, responsibilities: [...editingItem.responsibilities, newResp.trim()] });
                    setNewResp('');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                Add
              </button>
            </div>
          </div>

          {/* Technologies */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-zinc-300 font-mono block">
              Technologies Utilized
            </label>
            <div className="flex flex-wrap gap-2">
              {editingItem.technologies.map((tech, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300"
                >
                  <span>{tech}</span>
                  <button
                    type="button"
                    onClick={() => setEditingItem({
                      ...editingItem,
                      technologies: editingItem.technologies.filter((_, i) => i !== idx)
                    })}
                    className="text-zinc-500 hover:text-rose-400"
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
                      setEditingItem({ ...editingItem, technologies: [...editingItem.technologies, newTech.trim()] });
                      setNewTech('');
                    }
                  }
                }}
                placeholder="Add technology (e.g. Apache Kafka)..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (newTech.trim()) {
                    setEditingItem({ ...editingItem, technologies: [...editingItem.technologies, newTech.trim()] });
                    setNewTech('');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
              >
                Add
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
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
              Save Experience
            </button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {experience.map((item, idx) => (
          <div
            key={item.id}
            className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
              item.visible === false
                ? 'bg-zinc-950/40 border-zinc-800/40 opacity-60'
                : 'bg-zinc-900/60 border-zinc-800'
            }`}
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, 'up')}
                  className="p-1 rounded bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 disabled:opacity-30"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === experience.length - 1}
                  onClick={() => handleMove(idx, 'down')}
                  className="p-1 rounded bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 disabled:opacity-30"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white truncate">
                    {item.role}
                  </h4>
                  <span className="text-xs font-semibold text-indigo-400">
                    @ {item.organization}
                  </span>
                </div>
                <div className="text-xs text-zinc-400 truncate mt-0.5">
                  {item.startDate} — {item.endDate} {item.location ? `• ${item.location}` : ''}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleToggleVisible(item.id)}
                className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white"
                title={item.visible === false ? 'Show entry' : 'Hide entry'}
              >
                {item.visible === false ? <EyeOff className="w-4 h-4 text-amber-400" /> : <Eye className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setEditingItem({ ...item })}
                className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white"
                title="Edit"
              >
                <Edit3 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setDeleteId(item.id)}
                className="p-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 hover:text-rose-200"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        title="Delete Experience Entry"
        message="Are you sure you want to delete this experience? This cannot be undone."
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
