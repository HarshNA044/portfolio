import React, { useState } from 'react';
import { PersonalProfile } from '../../../types/portfolio';
import { Plus, X } from 'lucide-react';

interface AboutTabProps {
  profile: PersonalProfile;
  onChange: (updatedProfile: PersonalProfile) => void;
}

export const AboutTab: React.FC<AboutTabProps> = ({ profile, onChange }) => {
  const [newCareerInterest, setNewCareerInterest] = useState('');
  const [newTechInterest, setNewTechInterest] = useState('');
  const [newHighlight, setNewHighlight] = useState('');

  const handleAddCareerInterest = () => {
    if (!newCareerInterest.trim()) return;
    onChange({
      ...profile,
      careerInterests: [...profile.careerInterests, newCareerInterest.trim()]
    });
    setNewCareerInterest('');
  };

  const handleRemoveCareerInterest = (idx: number) => {
    onChange({
      ...profile,
      careerInterests: profile.careerInterests.filter((_, i) => i !== idx)
    });
  };

  const handleAddTechInterest = () => {
    if (!newTechInterest.trim()) return;
    onChange({
      ...profile,
      technicalInterests: [...profile.technicalInterests, newTechInterest.trim()]
    });
    setNewTechInterest('');
  };

  const handleRemoveTechInterest = (idx: number) => {
    onChange({
      ...profile,
      technicalInterests: profile.technicalInterests.filter((_, i) => i !== idx)
    });
  };

  const handleAddHighlight = () => {
    if (!newHighlight.trim()) return;
    onChange({
      ...profile,
      personalHighlights: [...profile.personalHighlights, newHighlight.trim()]
    });
    setNewHighlight('');
  };

  const handleRemoveHighlight = (idx: number) => {
    onChange({
      ...profile,
      personalHighlights: profile.personalHighlights.filter((_, i) => i !== idx)
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-white font-['Space_Grotesk']">
          About Me Management
        </h2>
        <p className="text-xs text-zinc-400 mt-1">
          Edit your deep personal narrative, academic specialization, career passions, and personal highlights.
        </p>
      </div>

      {/* Biography */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-200">Full Biography</h3>
        <textarea
          rows={5}
          value={profile.bio}
          onChange={(e) => onChange({ ...profile, bio: e.target.value })}
          placeholder="Share your journey in Computer Science, systems development, and engineering..."
          className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 resize-none"
        />
      </div>

      {/* Current Education */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-200">Current Academic Standing</h3>
        <input
          type="text"
          value={profile.currentEducation}
          onChange={(e) => onChange({ ...profile, currentEducation: e.target.value })}
          placeholder="e.g. Senior B.S. in Computer Science at UC Berkeley (Expected Dec 2025)"
          className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Career Interests */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-200">Career Interests</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {profile.careerInterests.map((interest, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
            >
              <span>{interest}</span>
              <button
                type="button"
                onClick={() => handleRemoveCareerInterest(idx)}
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
            value={newCareerInterest}
            onChange={(e) => setNewCareerInterest(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCareerInterest(); } }}
            placeholder="Add an interest (e.g. Distributed Systems Engineer)..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={handleAddCareerInterest}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Technical Interests */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-200">Technical Research & Engineering Interests</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {profile.technicalInterests.map((tech, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-200"
            >
              <span>{tech}</span>
              <button
                type="button"
                onClick={() => handleRemoveTechInterest(idx)}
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
            value={newTechInterest}
            onChange={(e) => setNewTechInterest(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTechInterest(); } }}
            placeholder="Add a technology domain (e.g. LLM Inference Acceleration)..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={handleAddTechInterest}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Personal Highlights */}
      <div className="p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-200">Academic & Personal Highlights</h3>
        <div className="space-y-2 mb-3">
          {profile.personalHighlights.map((hl, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3 text-xs text-zinc-300"
            >
              <span>{hl}</span>
              <button
                type="button"
                onClick={() => handleRemoveHighlight(idx)}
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
            value={newHighlight}
            onChange={(e) => setNewHighlight(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddHighlight(); } }}
            placeholder="Add a highlight (e.g. Dean's Honors List 4 Consecutive Semesters)..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
          <button
            type="button"
            onClick={handleAddHighlight}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};
