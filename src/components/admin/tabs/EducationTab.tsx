import React, { useState } from 'react';
import { EducationItem } from '../../../types/portfolio';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Edit3,
  X,
  GraduationCap,
  Image as ImageIcon,
  Link as LinkIcon,
  School,
  BookMarked,
  Award,
  Sparkles
} from 'lucide-react';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { MediaUploader } from '../../common/MediaUploader';
import { getEntityMonogram } from '../../../utils/monogram';

interface EducationTabProps {
  education: EducationItem[];
  onChange: (updated: EducationItem[]) => void;
}

const EDUCATION_LEVEL_PRESETS: {
  level: 'School' | 'Graduation' | 'Post Graduation' | 'PhD';
  label: string;
  badgeClass: string;
  defaultDegree: string;
  defaultField: string;
  defaultCoursework: string[];
}[] = [
  {
    level: 'School',
    label: 'School / 10th & 12th',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    defaultDegree: 'Senior Secondary (12th)',
    defaultField: 'Science with Computer Science',
    defaultCoursework: ['Physics', 'Chemistry', 'Mathematics', 'Computer Science']
  },
  {
    level: 'Graduation',
    label: 'Graduation (UG)',
    badgeClass: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    defaultDegree: 'Bachelor of Science (BSc.)',
    defaultField: 'Physical Science with Computer Science',
    defaultCoursework: ['Data Structures', 'Operating Systems', 'Computer Networks', 'Database Management']
  },
  {
    level: 'Post Graduation',
    label: 'Post Graduation (PG)',
    badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    defaultDegree: 'Master of Science (MSc.)',
    defaultField: 'Computer Science / AI',
    defaultCoursework: ['Machine Learning', 'Deep Learning', 'Advanced Algorithms']
  },
  {
    level: 'PhD',
    label: 'PhD / Doctorate',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    defaultDegree: 'Doctor of Philosophy (Ph.D.)',
    defaultField: 'Computer Science & Engineering',
    defaultCoursework: ['Advanced Research Methodologies', 'Doctoral Seminar']
  }
];

export const EducationTab: React.FC<EducationTabProps> = ({ education, onChange }) => {
  const [editingItem, setEditingItem] = useState<EducationItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newCourse, setNewCourse] = useState('');

  const handleAddNewWithPreset = (presetLevel?: 'School' | 'Graduation' | 'Post Graduation' | 'PhD') => {
    const preset = EDUCATION_LEVEL_PRESETS.find((p) => p.level === presetLevel);

    const newItem: EducationItem = {
      id: `edu-${Date.now()}`,
      institution: presetLevel === 'School' ? 'High School / Senior Secondary' : 'University / College Name',
      degree: preset ? preset.defaultDegree : 'Bachelor of Science',
      fieldOfStudy: preset ? preset.defaultField : 'Computer Science',
      level: presetLevel || 'Graduation',
      startYear: presetLevel === 'School' ? '2021' : presetLevel === 'Post Graduation' ? '2027' : presetLevel === 'PhD' ? '2029' : '2023',
      endYear: presetLevel === 'School' ? '2023' : presetLevel === 'Post Graduation' ? '2029' : presetLevel === 'PhD' ? 'Present' : '2027',
      grade: presetLevel === 'School' ? '90%' : '8.5 / 10 CGPA',
      location: 'New Delhi, India',
      description: '',
      logoUrl: '',
      relevantCoursework: preset ? preset.defaultCoursework : ['Data Structures', 'Algorithms'],
      order: education.length + 1
    };

    setEditingItem(newItem);
  };

  const handleSaveEdit = () => {
    if (!editingItem || !editingItem.institution.trim()) return;
    const exists = education.some((e) => e.id === editingItem.id);
    if (exists) {
      onChange(education.map((e) => (e.id === editingItem.id ? editingItem : e)));
    } else {
      onChange([...education, editingItem]);
    }
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    onChange(education.filter((e) => e.id !== id));
    setDeleteId(null);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= education.length) return;
    const items = [...education];
    const temp = items[index];
    items[index] = items[newIdx];
    items[newIdx] = temp;
    items.forEach((item, idx) => {
      item.order = idx + 1;
    });
    onChange(items);
  };

  const handleAddCoursework = () => {
    if (!newCourse.trim() || !editingItem) return;
    setEditingItem({
      ...editingItem,
      relevantCoursework: [...(editingItem.relevantCoursework || []), newCourse.trim()]
    });
    setNewCourse('');
  };

  const handleRemoveCoursework = (idx: number) => {
    if (!editingItem) return;
    setEditingItem({
      ...editingItem,
      relevantCoursework: (editingItem.relevantCoursework || []).filter((_, i) => i !== idx)
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header and Quick Add Category Buttons */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
              <span>Academic Qualifications</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Add and manage your school, graduation, post-graduation, and PhD qualifications with individual institution logos.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleAddNewWithPreset('Graduation')}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Qualification</span>
          </button>
        </div>

        {/* Quick Add Presets (School, Graduation, Post-Graduation, PhD) */}
        <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800">
          <span className="text-[11px] font-mono text-zinc-400 block mb-2 font-medium">
            Quick Add by Education Tier:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleAddNewWithPreset('School')}
              className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-emerald-950/40 border border-emerald-500/30 hover:border-emerald-500 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <School className="w-3.5 h-3.5 text-emerald-400" />
              <span>+ School (10th/12th)</span>
            </button>

            <button
              type="button"
              onClick={() => handleAddNewWithPreset('Graduation')}
              className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-indigo-950/40 border border-indigo-500/30 hover:border-indigo-500 text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
              <span>+ Graduation (UG)</span>
            </button>

            <button
              type="button"
              onClick={() => handleAddNewWithPreset('Post Graduation')}
              className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-purple-950/40 border border-purple-500/30 hover:border-purple-500 text-purple-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <BookMarked className="w-3.5 h-3.5 text-purple-400" />
              <span>+ Post Graduation (PG)</span>
            </button>

            <button
              type="button"
              onClick={() => handleAddNewWithPreset('PhD')}
              className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-amber-950/40 border border-amber-500/30 hover:border-amber-500 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>+ PhD / Doctorate</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editor Modal / Drawer */}
      {editingItem && (
        <div className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-indigo-500/40 shadow-2xl space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
            <h3 className="text-base font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
              <span>{editingItem.institution ? `Edit: ${editingItem.institution}` : 'New Qualification Entry'}</span>
            </h3>
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Education Level Selector */}
          <div>
            <label className="text-xs font-semibold text-zinc-300 font-mono block mb-2">
              Education Level / Tier *
            </label>
            <div className="flex flex-wrap gap-2">
              {['School', 'Graduation', 'Post Graduation', 'PhD', 'Diploma', 'Other'].map((lvl) => {
                const isActive = (editingItem.level || 'Graduation') === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setEditingItem({ ...editingItem, level: lvl })}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Institution / School / College Name *
              </label>
              <input
                type="text"
                required
                value={editingItem.institution}
                onChange={(e) => setEditingItem({ ...editingItem, institution: e.target.value })}
                placeholder="e.g. Delhi Public School, University of Delhi, etc."
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Degree / Standard (e.g. 10th/12th, BSc., MTech, Ph.D.)
              </label>
              <input
                type="text"
                value={editingItem.degree}
                onChange={(e) => setEditingItem({ ...editingItem, degree: e.target.value })}
                placeholder="e.g. BSc., Senior Secondary, MTech"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Field of Study / Stream / Specialization
              </label>
              <input
                type="text"
                value={editingItem.fieldOfStudy}
                onChange={(e) => setEditingItem({ ...editingItem, fieldOfStudy: e.target.value })}
                placeholder="e.g. Computer Science, Science (PCM), AI"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Grade / GPA / Percentage
              </label>
              <input
                type="text"
                value={editingItem.grade || ''}
                onChange={(e) => setEditingItem({ ...editingItem, grade: e.target.value })}
                placeholder="e.g. 8.33 / 10 CGPA or 94.2%"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Start Year
              </label>
              <input
                type="text"
                value={editingItem.startYear}
                onChange={(e) => setEditingItem({ ...editingItem, startYear: e.target.value })}
                placeholder="2023"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                End Year / Expected / Present
              </label>
              <input
                type="text"
                value={editingItem.endYear}
                onChange={(e) => setEditingItem({ ...editingItem, endYear: e.target.value })}
                placeholder="2027 or Present"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Location
              </label>
              <input
                type="text"
                value={editingItem.location || ''}
                onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
                placeholder="e.g. New Delhi, India"
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-zinc-300 font-mono block mb-1">
                Academic Description / Distinctions / Honors
              </label>
              <textarea
                rows={2}
                value={editingItem.description || ''}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                placeholder="Academic distinctions, societies, leadership roles, or research summary..."
                className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          </div>

          {/* School / College Logo Upload with Live Preview */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-200 font-mono flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                  <span>School / College Logo</span>
                </label>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Upload an emblem/logo image file or paste a direct image URL for this specific institution. If no logo is uploaded, the website automatically displays the generated letters monogram.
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
                    <div className="w-full h-full bg-[#fefce8] text-[#854d0e] font-bold font-mono text-sm flex items-center justify-center border border-amber-200">
                      {getEntityMonogram(editingItem.institution, 'ACAD')}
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
                  placeholder="https://... or upload file"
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

          {/* Coursework / Subjects */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-zinc-300 font-mono block">
              Relevant Coursework / Core Subjects
            </label>
            <div className="flex flex-wrap gap-2">
              {(editingItem.relevantCoursework || []).map((course, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300"
                >
                  <span>{course}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCoursework(idx)}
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
                value={newCourse}
                onChange={(e) => setNewCourse(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCoursework();
                  }
                }}
                placeholder="Add subject or course (e.g. Operating Systems, Mathematics, Data Structures)..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddCoursework}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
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
              Save Qualification Entry
            </button>
          </div>
        </div>
      )}

      {/* List of Education Entries */}
      <div className="space-y-3">
        {education.map((item, idx) => {
          const monogram = getEntityMonogram(item.institution, 'ACAD');
          const levelInfo = EDUCATION_LEVEL_PRESETS.find((p) => p.level === item.level);
          const badgeClass = levelInfo ? levelInfo.badgeClass : 'bg-zinc-800 text-zinc-300 border-zinc-700';

          return (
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
                    className="p-1 rounded bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === education.length - 1}
                    onClick={() => handleMove(idx, 'down')}
                    className="p-1 rounded bg-zinc-950 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </div>

                {/* Logo or Monogram in Item row */}
                <div className="w-12 h-12 rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden shrink-0 flex items-center justify-center shadow-inner">
                  {item.logoUrl ? (
                    <img src={item.logoUrl} alt={item.institution} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-mono font-bold text-xs text-amber-400">
                      {monogram}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center flex-wrap gap-2">
                    <h4 className="text-sm font-bold text-white truncate">
                      {item.institution}
                    </h4>
                    {item.level && (
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${badgeClass}`}>
                        {item.level}
                      </span>
                    )}
                    {item.grade && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {item.grade}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-400 truncate mt-0.5">
                    {item.degree} {item.fieldOfStudy ? `in ${item.fieldOfStudy}` : ''} ({item.startYear} — {item.endYear})
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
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
        title="Delete Qualification Entry"
        message="Are you sure you want to delete this educational record? This cannot be undone."
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
};
