import React, { useState } from 'react';
import { CertificationItem } from '../../../types/portfolio';
import { Plus, Trash2, ArrowUp, ArrowDown, Edit3, X, Award, FileText } from 'lucide-react';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { MediaUploader } from '../../common/MediaUploader';

interface CertificationsTabProps {
  certifications: CertificationItem[];
  onChange: (updated: CertificationItem[]) => void;
}

export const CertificationsTab: React.FC<CertificationsTabProps> = ({
  certifications,
  onChange
}) => {
  const [editingItem, setEditingItem] = useState<CertificationItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newSkill, setNewSkill] = useState('');

  const handleAddNew = () => {
    const newItem: CertificationItem = {
      id: `cert-${Date.now()}`,
      name: 'Certification Title',
      issuingOrganization: 'Amazon Web Services (AWS)',
      issueDate: '2024',
      credentialId: 'AWS-CERT-12345',
      credentialUrl: '',
      description: 'Validation of cloud architectural design principles.',
      skills: ['Cloud Architecture', 'Security'],
      order: certifications.length + 1
    };
    setEditingItem(newItem);
  };

  const handleSaveEdit = () => {
    if (!editingItem || !editingItem.name.trim()) return;
    const exists = certifications.some((c) => c.id === editingItem.id);
    if (exists) {
      onChange(certifications.map((c) => (c.id === editingItem.id ? editingItem : c)));
    } else {
      onChange([...certifications, editingItem]);
    }
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    onChange(certifications.filter((c) => c.id !== id));
    setDeleteId(null);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= certifications.length) return;
    const items = [...certifications];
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
            Certifications Management
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Manage professional credentials, verifiable IDs, certificate images, and PDF documents.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddNew}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Certification</span>
        </button>
      </div>

      {/* Editor Modal */}
      {editingItem && (
        <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-indigo-500/40 shadow-2xl space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <h3 className="text-base font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              <span>{editingItem.name ? `Edit: ${editingItem.name}` : 'New Certification Entry'}</span>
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
                Certification Name *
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
                Issuing Organization *
              </label>
              <input
                type="text"
                required
                value={editingItem.issuingOrganization}
                onChange={(e) => setEditingItem({ ...editingItem, issuingOrganization: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Issue Date (e.g. Dec 2024)
              </label>
              <input
                type="text"
                value={editingItem.issueDate}
                onChange={(e) => setEditingItem({ ...editingItem, issueDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Credential ID
              </label>
              <input
                type="text"
                value={editingItem.credentialId || ''}
                onChange={(e) => setEditingItem({ ...editingItem, credentialId: e.target.value })}
                placeholder="e.g. AWS-SAA-928172"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Credential Verification URL
              </label>
              <input
                type="url"
                value={editingItem.credentialUrl || ''}
                onChange={(e) => setEditingItem({ ...editingItem, credentialUrl: e.target.value })}
                placeholder="https://credly.com/badges/..."
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Skills Gained (comma-separated)
              </label>
              <input
                type="text"
                value={(editingItem.skills || []).join(', ')}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    skills: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  })
                }
                placeholder="e.g. Prompt Engineering, Gemini, LLMs"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={editingItem.description || ''}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          </div>

          {/* Uploaders for Certificate Image AND Certificate PDF */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MediaUploader
              label="Certificate Image (Preview Visual)"
              category="certificate"
              currentUrl={editingItem.imageUrl}
              onUploaded={(url) => setEditingItem({ ...editingItem, imageUrl: url })}
              onRemove={() => setEditingItem({ ...editingItem, imageUrl: '' })}
            />

            <MediaUploader
              label="Certificate PDF (Official Document)"
              acceptTypes="pdf"
              category="document"
              currentUrl={editingItem.pdfUrl}
              onUploaded={(url) => setEditingItem({ ...editingItem, pdfUrl: url })}
              onRemove={() => setEditingItem({ ...editingItem, pdfUrl: '' })}
              helperText="Users can download or inspect PDF"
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
              Save Certification
            </button>
          </div>
        </div>
      )}

      {/* Certifications List */}
      <div className="space-y-3">
        {certifications.map((cert, idx) => (
          <div
            key={cert.id}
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
                  disabled={idx === certifications.length - 1}
                  onClick={() => handleMove(idx, 'down')}
                  className="p-1 rounded bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 disabled:opacity-30"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white truncate">
                    {cert.name}
                  </h4>
                  {cert.pdfUrl && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      PDF Attached
                    </span>
                  )}
                </div>
                <div className="text-xs text-zinc-400 truncate mt-0.5">
                  {cert.issuingOrganization} • Issued {cert.issueDate}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditingItem({ ...cert })}
                className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-750 text-zinc-300 hover:text-white"
                title="Edit"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(cert.id)}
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
        title="Delete Certification"
        message="Are you sure you want to delete this certification? This will remove any associated document links."
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
