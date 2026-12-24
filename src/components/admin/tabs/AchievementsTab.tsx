import React, { useState } from 'react';
import { AchievementItem } from '../../../types/portfolio';
import { Plus, Trash2, ArrowUp, ArrowDown, Edit3, X, Trophy } from 'lucide-react';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { MediaUploader } from '../../common/MediaUploader';

interface AchievementsTabProps {
  achievements: AchievementItem[];
  onChange: (updated: AchievementItem[]) => void;
}

export const AchievementsTab: React.FC<AchievementsTabProps> = ({
  achievements,
  onChange
}) => {
  const [editingItem, setEditingItem] = useState<AchievementItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleAddNew = () => {
    const newItem: AchievementItem = {
      id: `ach-${Date.now()}`,
      title: 'Achievement Title',
      organization: 'Awarding Body',
      date: '2024',
      description: 'Significance of this recognition and technical benchmark.',
      positionOrResult: '1st Place / Top 1%',
      externalUrl: '',
      order: achievements.length + 1
    };
    setEditingItem(newItem);
  };

  const handleSaveEdit = () => {
    if (!editingItem || !editingItem.title.trim()) return;
    const exists = achievements.some((a) => a.id === editingItem.id);
    if (exists) {
      onChange(achievements.map((a) => (a.id === editingItem.id ? editingItem : a)));
    } else {
      onChange([...achievements, editingItem]);
    }
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    onChange(achievements.filter((a) => a.id !== id));
    setDeleteId(null);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= achievements.length) return;
    const items = [...achievements];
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
            Achievements & Honors
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Maintain collegiate honors, competitive programming finishes, and scholarship distinctions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddNew}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Achievement</span>
        </button>
      </div>

      {/* Editor Modal */}
      {editingItem && (
        <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-indigo-500/40 shadow-2xl space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <h3 className="text-base font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>{editingItem.title ? `Edit: ${editingItem.title}` : 'New Achievement Entry'}</span>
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
                Achievement Title *
              </label>
              <input
                type="text"
                required
                value={editingItem.title}
                onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Awarding Organization *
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
                Date (e.g. Nov 2024)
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
                Position / Result (e.g. 1st Place / $10,000 Award)
              </label>
              <input
                type="text"
                value={editingItem.positionOrResult || ''}
                onChange={(e) => setEditingItem({ ...editingItem, positionOrResult: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={editingItem.description}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Verification / External URL
              </label>
              <input
                type="url"
                value={editingItem.externalUrl || ''}
                onChange={(e) => setEditingItem({ ...editingItem, externalUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MediaUploader
              label="Supporting Image"
              category="certificate"
              currentUrl={editingItem.imageUrl}
              onUploaded={(url) => setEditingItem({ ...editingItem, imageUrl: url })}
              onRemove={() => setEditingItem({ ...editingItem, imageUrl: '' })}
            />

            <MediaUploader
              label="Supporting Document / PDF"
              acceptTypes="pdf"
              category="document"
              currentUrl={editingItem.documentUrl}
              onUploaded={(url) => setEditingItem({ ...editingItem, documentUrl: url })}
              onRemove={() => setEditingItem({ ...editingItem, documentUrl: '' })}
            />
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
              Save Achievement
            </button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {achievements.map((item, idx) => (
          <div
            key={item.id}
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
                  disabled={idx === achievements.length - 1}
                  onClick={() => handleMove(idx, 'down')}
                  className="p-1 rounded bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 disabled:opacity-30"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white truncate">
                    {item.title}
                  </h4>
                  {item.positionOrResult && (
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {item.positionOrResult}
                    </span>
                  )}
                </div>
                <div className="text-xs text-zinc-400 truncate mt-0.5">
                  {item.organization} • {item.date}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditingItem({ ...item })}
                className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-750 text-zinc-300 hover:text-white"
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
        title="Delete Achievement"
        message="Are you sure you want to delete this achievement?"
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
