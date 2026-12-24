import React, { useState } from 'react';
import { ProjectItem } from '../../../types/portfolio';
import { Plus, Trash2, ArrowUp, ArrowDown, Edit3, X, Star, ExternalLink, Github, FolderGit2 } from 'lucide-react';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { MediaUploader } from '../../common/MediaUploader';

interface ProjectsTabProps {
  projects: ProjectItem[];
  onChange: (updated: ProjectItem[]) => void;
}

export const ProjectsTab: React.FC<ProjectsTabProps> = ({ projects, onChange }) => {
  const [editingItem, setEditingItem] = useState<ProjectItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newTech, setNewTech] = useState('');
  const [newFeature, setNewFeature] = useState('');

  const handleAddNew = () => {
    const newItem: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: 'New Project Title',
      category: 'Distributed Systems',
      shortDescription: 'High-level description of what the project accomplishes.',
      detailedDescription: 'In-depth architectural breakdown, benchmarks, and engineering trade-offs.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
      images: [],
      technologies: ['TypeScript', 'Go', 'Docker'],
      githubUrl: 'https://github.com/',
      demoUrl: '',
      features: ['High-throughput consensus', 'Sub-millisecond latency'],
      status: 'Active',
      startDate: '2024',
      endDate: '2024',
      featured: false,
      order: projects.length + 1
    };
    setEditingItem(newItem);
  };

  const handleSaveEdit = () => {
    if (!editingItem || !editingItem.title.trim()) return;
    const exists = projects.some((p) => p.id === editingItem.id);
    if (exists) {
      onChange(projects.map((p) => (p.id === editingItem.id ? editingItem : p)));
    } else {
      onChange([...projects, editingItem]);
    }
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    onChange(projects.filter((p) => p.id !== id));
    setDeleteId(null);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= projects.length) return;
    const items = [...projects];
    const temp = items[index];
    items[index] = items[newIdx];
    items[newIdx] = temp;
    items.forEach((item, idx) => {
      item.order = idx + 1;
    });
    onChange(items);
  };

  const handleToggleFeatured = (id: string) => {
    onChange(projects.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p)));
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white font-['Space_Grotesk']">
            Projects Management
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Showcase systems implementations, algorithms, and full-stack software with 50% split card visuals.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddNew}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Editor Modal */}
      {editingItem && (
        <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-indigo-500/40 shadow-2xl space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <h3 className="text-base font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-indigo-400" />
              <span>{editingItem.title ? `Edit: ${editingItem.title}` : 'New Project Entry'}</span>
            </h3>
            <button
              onClick={() => setEditingItem(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Featured Toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
            <div>
              <div className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-400 fill-current" />
                <span>Featured Project</span>
              </div>
              <div className="text-[11px] text-zinc-500">Highlighted with special badge and prioritized ordering</div>
            </div>
            <button
              type="button"
              onClick={() => setEditingItem({ ...editingItem, featured: !editingItem.featured })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                editingItem.featured ? 'bg-amber-500' : 'bg-zinc-800'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  editingItem.featured ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Project Name *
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
                Project Category
              </label>
              <input
                type="text"
                value={editingItem.category}
                onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                placeholder="e.g. Distributed Systems, AI / Machine Learning"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Short Description (Cards)
              </label>
              <textarea
                rows={2}
                value={editingItem.shortDescription}
                onChange={(e) => setEditingItem({ ...editingItem, shortDescription: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Detailed Case Study / Description (Modal View)
              </label>
              <textarea
                rows={4}
                value={editingItem.detailedDescription || ''}
                onChange={(e) => setEditingItem({ ...editingItem, detailedDescription: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                GitHub Repository URL
              </label>
              <input
                type="url"
                value={editingItem.githubUrl || ''}
                onChange={(e) => setEditingItem({ ...editingItem, githubUrl: e.target.value })}
                placeholder="https://github.com/username/repo"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Live Demo URL
              </label>
              <input
                type="url"
                value={editingItem.demoUrl || ''}
                onChange={(e) => setEditingItem({ ...editingItem, demoUrl: e.target.value })}
                placeholder="https://project-demo.com"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Project Status
              </label>
              <input
                type="text"
                value={editingItem.status || ''}
                onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value })}
                placeholder="e.g. Production, Research Prototype, In Progress"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Team / Solo Info
              </label>
              <input
                type="text"
                value={editingItem.teamInfo || ''}
                onChange={(e) => setEditingItem({ ...editingItem, teamInfo: e.target.value })}
                placeholder="e.g. Solo Developer or Team of 3"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Primary Split-Card Thumbnail Uploader */}
          <div>
            <MediaUploader
              label="Primary Project Cover Image (Fills 50% of the Big Project Card)"
              category="project"
              currentUrl={editingItem.thumbnailUrl}
              onUploaded={(url) => setEditingItem({
                ...editingItem,
                thumbnailUrl: url,
                images: url ? [url, ...(editingItem.images?.filter(img => img !== editingItem.thumbnailUrl && img !== url) || [])] : editingItem.images
              })}
              onRemove={() => setEditingItem({
                ...editingItem,
                thumbnailUrl: '',
                images: (editingItem.images || []).filter(img => img !== editingItem.thumbnailUrl)
              })}
              helperText="High-resolution image (16:9 or 4:3 ratio recommended)"
            />
          </div>

          {/* Key Features */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-zinc-300 font-mono block">
              Key Features & Architectural Capabilities
            </label>
            <div className="space-y-2">
              {(editingItem.features || []).map((feat, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3 text-xs text-zinc-300"
                >
                  <span>{feat}</span>
                  <button
                    type="button"
                    onClick={() => setEditingItem({
                      ...editingItem,
                      features: (editingItem.features || []).filter((_, i) => i !== idx)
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
                value={newFeature}
                onChange={(e) => setNewFeature(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newFeature.trim()) {
                      setEditingItem({ ...editingItem, features: [...(editingItem.features || []), newFeature.trim()] });
                      setNewFeature('');
                    }
                  }
                }}
                placeholder="Add key feature..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (newFeature.trim()) {
                    setEditingItem({ ...editingItem, features: [...(editingItem.features || []), newFeature.trim()] });
                    setNewFeature('');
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
                placeholder="Add technology (e.g. Redis, WebSockets)..."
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
              Save Project
            </button>
          </div>
        </div>
      )}

      {/* Projects List */}
      <div className="space-y-3">
        {projects.map((project, idx) => (
          <div
            key={project.id}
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
                  disabled={idx === projects.length - 1}
                  onClick={() => handleMove(idx, 'down')}
                  className="p-1 rounded bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 disabled:opacity-30"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>

              {/* Small thumbnail preview */}
              <div className="w-14 h-10 rounded-lg overflow-hidden bg-zinc-950 border border-zinc-800 shrink-0 flex items-center justify-center">
                {project.thumbnailUrl?.trim() ? (
                  <img src={project.thumbnailUrl} alt={project.title} className="w-full h-full object-cover" />
                ) : (
                  <FolderGit2 className="w-4 h-4 text-zinc-600" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white truncate">
                    {project.title}
                  </h4>
                  {project.featured && (
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                      <Star className="w-3 h-3 fill-current" />
                      Featured
                    </span>
                  )}
                </div>
                <div className="text-xs text-zinc-400 truncate mt-0.5">
                  {project.category} • {project.technologies.slice(0, 3).join(', ')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleToggleFeatured(project.id)}
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  project.featured
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white'
                }`}
                title="Toggle Featured"
              >
                <Star className={`w-4 h-4 ${project.featured ? 'fill-current' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => setEditingItem({ ...project })}
                className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-750 text-zinc-300 hover:text-white"
                title="Edit"
              >
                <Edit3 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setDeleteId(project.id)}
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
        title="Delete Project"
        message="Are you sure you want to delete this project? This will remove its case study and media links."
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
