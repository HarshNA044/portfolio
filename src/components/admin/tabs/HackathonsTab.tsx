import React, { useState } from 'react';
import { HackathonItem } from '../../../types/portfolio';
import { Plus, Trash2, ArrowUp, ArrowDown, Edit3, X, Flame } from 'lucide-react';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { MediaUploader } from '../../common/MediaUploader';

interface HackathonsTabProps {
  hackathons: HackathonItem[];
  onChange: (updated: HackathonItem[]) => void;
}

export const HackathonsTab: React.FC<HackathonsTabProps> = ({ hackathons, onChange }) => {
  const [editingItem, setEditingItem] = useState<HackathonItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newTech, setNewTech] = useState('');

  const handleAddNew = () => {
    const newItem: HackathonItem = {
      id: `hack-${Date.now()}`,
      name: 'Hackathon Name',
      projectTitle: 'Project Name',
      organizer: 'Collegiate Major League Hacking',
      date: '2024',
      award: '1st Place Overall ($5,000)',
      description: 'Built a real-time distributed application during a 36-hour sprint.',
      technologies: ['React', 'WebSockets', 'Python'],
      teamSize: 4,
      githubUrl: '',
      projectUrl: '',
      order: hackathons.length + 1
    };
    setEditingItem(newItem);
  };

  const handleSaveEdit = () => {
    if (!editingItem || !editingItem.name.trim()) return;
    const exists = hackathons.some((h) => h.id === editingItem.id);
    if (exists) {
      onChange(hackathons.map((h) => (h.id === editingItem.id ? editingItem : h)));
    } else {
      onChange([...hackathons, editingItem]);
    }
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    onChange(hackathons.filter((h) => h.id !== id));
    setDeleteId(null);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= hackathons.length) return;
    const items = [...hackathons];
    const temp = items[index];
    items[index] = items[newIdx];
    items[newIdx] = temp;
    items.forEach((item, idx) => {
      item.order = idx + 1;
    });
    onChange(items);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-['Space_Grotesk']">
            Hackathons & Competitions
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Showcase sprint hackathons, awards won, collaborative team sizes, and Devpost demos.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddNew}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Hackathon</span>
        </button>
      </div>

      {/* Editor Modal */}
      {editingItem && (
        <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-indigo-500/40 shadow-2xl space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <h3 className="text-base font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <Flame className="w-5 h-5 text-purple-400" />
              <span>{editingItem.name ? `Edit: ${editingItem.name}` : 'New Hackathon Entry'}</span>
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
                Hackathon Name *
              </label>
              <input
                type="text"
                required
                value={editingItem.name}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Project Title Built *
              </label>
              <input
                type="text"
                required
                value={editingItem.projectTitle}
                onChange={(e) => setEditingItem({ ...editingItem, projectTitle: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Organizer / Host
              </label>
              <input
                type="text"
                value={editingItem.organizer}
                onChange={(e) => setEditingItem({ ...editingItem, organizer: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Award Won / Placement
              </label>
              <input
                type="text"
                value={editingItem.award || ''}
                onChange={(e) => setEditingItem({ ...editingItem, award: e.target.value })}
                placeholder="e.g. 1st Place Overall & Best IoT Hack"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Date (e.g. Oct 2024)
              </label>
              <input
                type="text"
                value={editingItem.date}
                onChange={(e) => setEditingItem({ ...editingItem, date: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Team Size
              </label>
              <input
                type="number"
                value={editingItem.teamSize || 4}
                onChange={(e) => setEditingItem({ ...editingItem, teamSize: parseInt(e.target.value) || 1 })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Project Overview & Challenge Solved
              </label>
              <textarea
                rows={2}
                value={editingItem.description}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                GitHub Repository
              </label>
              <input
                type="url"
                value={editingItem.githubUrl || ''}
                onChange={(e) => setEditingItem({ ...editingItem, githubUrl: e.target.value })}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Devpost / Demo Link
              </label>
              <input
                type="url"
                value={editingItem.projectUrl || ''}
                onChange={(e) => setEditingItem({ ...editingItem, projectUrl: e.target.value })}
                placeholder="https://devpost.com/software/..."
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Project Screenshot / Banner */}
          <div>
            <MediaUploader
              label="Hackathon Showcase Image"
              category="project"
              currentUrl={editingItem.imageUrl}
              onUploaded={(url) => setEditingItem({ ...editingItem, imageUrl: url })}
              onRemove={() => setEditingItem({ ...editingItem, imageUrl: '' })}
            />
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
                placeholder="Add technology..."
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
              Save Hackathon
            </button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {hackathons.map((hack, idx) => (
          <div
            key={hack.id}
            className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between gap-4"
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
                  disabled={idx === hackathons.length - 1}
                  onClick={() => handleMove(idx, 'down')}
                  className="p-1 rounded bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 disabled:opacity-30"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white truncate">
                    {hack.name}
                  </h4>
                  {hack.award && (
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      {hack.award}
                    </span>
                  )}
                </div>
                <div className="text-xs text-zinc-400 truncate mt-0.5">
                  Project: {hack.projectTitle} • {hack.organizer}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditingItem({ ...hack })}
                className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white"
                title="Edit"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(hack.id)}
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
        title="Delete Hackathon Entry"
        message="Are you sure you want to delete this hackathon record?"
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
