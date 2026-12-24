import React, { useState, useRef } from 'react';
import {
  FileText,
  User,
  Briefcase,
  GraduationCap,
  Cpu,
  FolderGit2,
  Award,
  Palette,
  Settings,
  ExternalLink,
  LogOut,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  X,
  Check
} from 'lucide-react';
import {
  PortfolioData,
  ExperienceItem,
  EducationItem,
  ProjectItem,
  CertificationItem,
  SkillCategoryGroup,
  SkillItem,
  HighlightStat
} from '../../types/portfolio';
import { api } from '../../services/api';

interface AdminDashboardProps {
  initialData: PortfolioData;
  onExit: () => void;
  onSaveSuccess: (updatedData: PortfolioData) => void;
}

type TabType =
  | 'resume'
  | 'profile'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'theme'
  | 'settings';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialData,
  onExit,
  onSaveSuccess
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('resume');
  const [data, setData] = useState<PortfolioData>(initialData);

  // Resume tab state
  const [resumeUploading, setResumeUploading] = useState(false);
  const [resumeStatus, setResumeStatus] = useState<{ msg: string; type: 'ok' | 'err' | 'info' } | null>(null);
  const [parsedPreview, setParsedPreview] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile status message
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [socialsMsg, setSocialsMsg] = useState<string | null>(null);
  const [statsMsg, setStatsMsg] = useState<string | null>(null);
  const [skillsMsg, setSkillsMsg] = useState<string | null>(null);
  const [newSkillInput, setNewSkillInput] = useState<{ [catIdx: number]: string }>({});

  // Password state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);

  // Save helper
  const commitData = async (updated: PortfolioData, message?: string) => {
    setData(updated);
    onSaveSuccess(updated);
    try {
      await api.savePortfolio(updated);
    } catch (e) {
      console.error('Failed to auto-save to server:', e);
    }
  };

  // Logout handler
  const handleLogout = () => {
    api.logout();
    onExit();
  };

  // ==========================================
  // RESUME TAB LOGIC
  // ==========================================
  const handleFileUpload = async (file: File) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'pdf' && ext !== 'docx') {
      setResumeStatus({
        msg: 'Please upload a .pdf or .docx resume file.',
        type: 'err'
      });
      return;
    }

    setResumeUploading(true);
    setResumeStatus({
      msg: 'Uploading and parsing resume with AI...',
      type: 'info'
    });

    try {
      const response = await api.uploadAndParseResume(file);
      setResumeUploading(false);

      if (response.success && response.extractedData) {
        setResumeStatus({
          msg: 'Parsed successfully. Review the fields below, then apply to portfolio.',
          type: 'ok'
        });

        // Structure parsed data for review
        const p = response.extractedData;
        setParsedPreview({
          name: p.personal?.name || data.profile.name,
          title: p.personal?.title || data.profile.title,
          email: p.personal?.email || data.profile.email,
          phone: p.personal?.phone || data.profile.phone,
          location: p.personal?.location || data.profile.location,
          summary: p.personal?.bio || p.personal?.shortIntro || data.profile.bio,
          experience: p.experience || [],
          education: p.education || [],
          skills: p.skills || [],
          certifications: p.certifications || [],
          projects: p.projects || [],
          raw: p
        });
      } else {
        setResumeStatus({
          msg: response.error || 'Could not parse resume with AI. Please verify the file content.',
          type: 'err'
        });
      }
    } catch (err: any) {
      setResumeUploading(false);
      setResumeStatus({
        msg: 'Failed to process resume: ' + (err.message || 'Server error'),
        type: 'err'
      });
    }
  };

  const applyParsedResume = async () => {
    if (!parsedPreview) return;

    const updated: PortfolioData = {
      ...data,
      profile: {
        ...data.profile,
        name: parsedPreview.name || data.profile.name,
        title: parsedPreview.title || data.profile.title,
        email: parsedPreview.email || data.profile.email,
        phone: parsedPreview.phone || data.profile.phone,
        location: parsedPreview.location || data.profile.location,
        bio: parsedPreview.summary || data.profile.bio,
        about: parsedPreview.summary || data.profile.about,
        shortIntro: parsedPreview.summary?.slice(0, 160) || data.profile.shortIntro,
      },
      experience: (parsedPreview.experience && parsedPreview.experience.length > 0)
        ? parsedPreview.experience
        : data.experience,
      education: (parsedPreview.education && parsedPreview.education.length > 0)
        ? parsedPreview.education
        : data.education,
      skills: (parsedPreview.skills && parsedPreview.skills.length > 0)
        ? parsedPreview.skills
        : data.skills,
      certifications: (parsedPreview.certifications && parsedPreview.certifications.length > 0)
        ? parsedPreview.certifications
        : data.certifications,
      projects: (parsedPreview.projects && parsedPreview.projects.length > 0)
        ? parsedPreview.projects
        : data.projects,
    };

    // If skills are available, also organize into skillCategories
    if (parsedPreview.skills && parsedPreview.skills.length > 0) {
      const map = new Map<string, string[]>();
      for (const s of parsedPreview.skills) {
        const cat = s.category || 'Tools & Technologies';
        if (!map.has(cat)) map.set(cat, []);
        map.get(cat)!.push(s.name);
      }
      updated.skillCategories = Array.from(map.entries()).map(([category, items]) => ({
        category,
        items
      }));
    }

    await commitData(updated);
    setResumeStatus({
      msg: 'Applied! Your portfolio has been updated with your resume data.',
      type: 'ok'
    });
    setParsedPreview(null);
  };

  // ==========================================
  // PROFILE TAB HANDLERS
  // ==========================================
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await commitData(data);
    setProfileMsg('Saved profile successfully.');
    setTimeout(() => setProfileMsg(null), 3000);
  };

  const handleSaveSocials = async (e: React.FormEvent) => {
    e.preventDefault();
    await commitData(data);
    setSocialsMsg('Saved social links.');
    setTimeout(() => setSocialsMsg(null), 3000);
  };

  const handleSaveStats = async (e: React.FormEvent) => {
    e.preventDefault();
    await commitData(data);
    setStatsMsg('Saved highlight stats.');
    setTimeout(() => setStatsMsg(null), 3000);
  };

  // ==========================================
  // LIST HANDLERS (EXPERIENCE, EDUCATION, ETC)
  // ==========================================
  const addExperience = () => {
    const newItem: ExperienceItem = {
      id: 'exp-' + Date.now(),
      organization: 'Company Name',
      role: 'Software Engineer',
      startDate: '2023',
      endDate: 'Present',
      location: '',
      description: 'Worked on software development projects.',
      responsibilities: [],
      technologies: [],
      order: (data.experience || []).length,
      visible: true
    };
    const updated = { ...data, experience: [...(data.experience || []), newItem] };
    commitData(updated);
  };

  const removeExperience = (idx: number) => {
    const list = [...(data.experience || [])];
    list.splice(idx, 1);
    commitData({ ...data, experience: list });
  };

  const addEducation = () => {
    const newItem: EducationItem = {
      id: 'edu-' + Date.now(),
      institution: 'University Name',
      degree: 'B.S. in Computer Science',
      fieldOfStudy: 'Computer Science',
      startYear: '2021',
      endYear: '2025',
      location: '',
      description: 'Relevant coursework and activities.',
      order: (data.education || []).length
    };
    const updated = { ...data, education: [...(data.education || []), newItem] };
    commitData(updated);
  };

  const removeEducation = (idx: number) => {
    const list = [...(data.education || [])];
    list.splice(idx, 1);
    commitData({ ...data, education: list });
  };

  const addProject = () => {
    const newItem: ProjectItem = {
      id: 'proj-' + Date.now(),
      title: 'New Project',
      category: 'Web App',
      shortDescription: 'A brief description of this project.',
      detailedDescription: 'Detailed overview of architecture and features.',
      thumbnailUrl: '',
      images: [],
      technologies: ['TypeScript', 'React'],
      githubUrl: '',
      demoUrl: '',
      features: [],
      status: 'Completed',
      featured: false,
      order: (data.projects || []).length
    };
    const updated = { ...data, projects: [...(data.projects || []), newItem] };
    commitData(updated);
  };

  const removeProject = (idx: number) => {
    const list = [...(data.projects || [])];
    list.splice(idx, 1);
    commitData({ ...data, projects: list });
  };

  const addCertification = () => {
    const newItem: CertificationItem = {
      id: 'cert-' + Date.now(),
      name: 'Certificate Name',
      issuingOrganization: 'Issuing Organization',
      issueDate: '2024',
      order: (data.certifications || []).length
    };
    const updated = { ...data, certifications: [...(data.certifications || []), newItem] };
    commitData(updated);
  };

  const removeCertification = (idx: number) => {
    const list = [...(data.certifications || [])];
    list.splice(idx, 1);
    commitData({ ...data, certifications: list });
  };

  const syncCategoriesToSkills = (cats: SkillCategoryGroup[]): { categories: SkillCategoryGroup[]; skills: SkillItem[] } => {
    const cleanCats: SkillCategoryGroup[] = [];
    const allSkills: SkillItem[] = [];

    cats.forEach((c, catIdx) => {
      const catTitle = (c.category || 'General').trim();
      const rawItems = Array.isArray(c.items) ? c.items : [];
      const cleanItems: string[] = [];

      rawItems.forEach((it, itIdx) => {
        const name = typeof it === 'string' ? it.trim() : ((it as any)?.name || (it as any)?.title || '').trim();
        if (name && !cleanItems.includes(name)) {
          cleanItems.push(name);
          allSkills.push({
            id: `sk-${catIdx}-${itIdx}-${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
            name,
            category: catTitle as any,
            proficiency: 'Proficient',
            order: allSkills.length + 1
          });
        }
      });

      cleanCats.push({
        category: catTitle,
        items: cleanItems
      });
    });

    return { categories: cleanCats, skills: allSkills };
  };

  const saveSkillCategories = async (cats: SkillCategoryGroup[]) => {
    const { categories, skills } = syncCategoriesToSkills(cats);
    const updated = {
      ...data,
      skillCategories: categories,
      skills
    };
    await commitData(updated);
    setSkillsMsg('Skills saved successfully!');
    setTimeout(() => setSkillsMsg(null), 3500);
  };

  const addSkillCategory = () => {
    const current = data.skillCategories || [];
    const updated = [
      ...current,
      { category: 'New Category', items: ['Skill 1'] }
    ];
    saveSkillCategories(updated);
  };

  const removeSkillCategory = (idx: number) => {
    const list = [...(data.skillCategories || [])];
    list.splice(idx, 1);
    saveSkillCategories(list);
  };

  const addSkillToCategory = (catIdx: number, skillName: string) => {
    const trimmed = skillName.trim();
    if (!trimmed) return;
    const list = [...(data.skillCategories || [])];
    const cat = list[catIdx];
    if (!cat) return;
    const existing = (cat.items || []).map(i => typeof i === 'string' ? i.trim() : ((i as any)?.name || '').trim());
    // Split by comma if user entered comma-separated items
    const newItems = trimmed.split(',').map(s => s.trim()).filter(Boolean);
    const merged = [...existing];
    newItems.forEach(item => {
      if (!merged.includes(item)) merged.push(item);
    });
    list[catIdx] = { ...cat, items: merged };
    saveSkillCategories(list);
    setNewSkillInput(prev => ({ ...prev, [catIdx]: '' }));
  };

  const removeSkillFromCategory = (catIdx: number, skillIdx: number) => {
    const list = [...(data.skillCategories || [])];
    const cat = list[catIdx];
    if (!cat) return;
    const items = [...(cat.items || [])];
    items.splice(skillIdx, 1);
    list[catIdx] = { ...cat, items };
    saveSkillCategories(list);
  };

  const updateCategoryName = (catIdx: number, newName: string) => {
    const list = [...(data.skillCategories || [])];
    if (!list[catIdx]) return;
    list[catIdx] = { ...list[catIdx], category: newName };
    setData({ ...data, skillCategories: list });
  };

  // Change password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 4) {
      setPasswordMsg({ msg: 'Password should be at least 4 characters.', type: 'err' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ msg: "Passwords don't match.", type: 'err' });
      return;
    }
    await api.changePassword(newPassword);
    setPasswordMsg({ msg: 'Password updated successfully.', type: 'ok' });
    setNewPassword('');
    setConfirmPassword('');
  };

  // Reset portfolio
  const handleResetPortfolio = async () => {
    if (!window.confirm('This will erase custom content and reset to placeholder defaults. Continue?')) {
      return;
    }
    const fresh = await api.resetPortfolio();
    setData(fresh);
    onSaveSuccess(fresh);
    alert('Portfolio reset to defaults.');
  };

  return (
    <div className="min-h-screen bg-[var(--paper-2)] text-[var(--text-light)]">
      
      {/* Topbar */}
      <div className="bg-[var(--ink)] text-white px-6 py-3 flex justify-between items-center border-b border-[var(--line-dark)] sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center font-display font-bold text-white text-sm shadow-sm ring-1 ring-white/20">
            {(data.profile.name || 'P').trim().charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-display font-bold text-[16px] tracking-tight text-white leading-tight flex items-center gap-2">
              <span>Admin Dashboard</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live CMS
              </span>
            </div>
            <div className="text-[11.5px] font-mono text-[var(--text-dark-mute)]">
              {data.profile.name || 'Developer'} • Changes persist in real-time
            </div>
          </div>
        </div>

        <div className="flex gap-2.5 items-center">
          <button
            onClick={onExit}
            className="font-mono text-[12.5px] bg-[rgba(255,255,255,0.06)] hover:bg-[rgba(255,255,255,0.12)] border border-[var(--line-dark)] text-white hover:border-slate-500 px-3.5 py-1.5 rounded-lg cursor-pointer transition-all flex items-center gap-1.5"
          >
            <span>View Portfolio</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleLogout}
            className="font-mono text-[12.5px] bg-[rgba(239,68,68,0.1)] hover:bg-[rgba(239,68,68,0.2)] border border-red-500/30 text-rose-300 hover:text-rose-200 px-3.5 py-1.5 rounded-lg cursor-pointer transition-all flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col md:flex-row min-h-[calc(100vh-57px)]">
        
        {/* Sidebar */}
        <div className="w-full md:w-[240px] bg-[var(--ink-2)] py-3 md:py-6 flex md:flex-col overflow-x-auto shrink-0 border-r border-[var(--line-dark)] px-2">
          {[
            { id: 'resume', label: 'Resume Import', icon: FileText, count: null },
            { id: 'profile', label: 'Profile & Bio', icon: User, count: null },
            { id: 'experience', label: 'Experience', icon: Briefcase, count: (data.experience || []).length },
            { id: 'education', label: 'Education', icon: GraduationCap, count: (data.education || []).length },
            { id: 'skills', label: 'Skills & Tech', icon: Cpu, count: (data.skills || []).length || (data.skillCategories || []).reduce((acc, c) => acc + (c.items?.length || 0), 0) },
            { id: 'projects', label: 'Projects', icon: FolderGit2, count: (data.projects || []).length },
            { id: 'certifications', label: 'Certifications', icon: Award, count: (data.certifications || []).length },
            { id: 'theme', label: 'Customize Theme', icon: Palette, count: null },
            { id: 'settings', label: 'Settings', icon: Settings, count: null }
          ].map(tab => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`w-auto md:w-full text-left bg-transparent border-none py-2.5 px-3.5 rounded-lg text-[13px] font-medium whitespace-nowrap cursor-pointer transition-all flex items-center justify-between gap-3 mb-1 ${
                  isActive
                    ? 'text-white bg-[var(--primary)] font-semibold shadow-sm'
                    : 'text-[var(--text-dark-mute)] hover:text-white hover:bg-[rgba(255,255,255,0.05)]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </div>
                {tab.count !== null && tab.count > 0 && (
                  <span className={`text-[11px] font-mono px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[var(--ink-3)] text-slate-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 p-5 sm:p-9 md:p-[34px_40px] overflow-y-auto max-h-[calc(100vh-57px)]">
          
          {/* ================= TAB 1: RESUME IMPORT ================= */}
          {activeTab === 'resume' && (
            <div>
              <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
                <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                  Import from resume
                </h3>
                <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                  Upload a PDF or Word (.docx) resume. It'll be read automatically and used to fill in your profile, experience, education, and skills — you'll get a chance to review before anything is saved.
                </p>

                {/* Drop Zone */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files[0]) handleFileUpload(e.dataTransfer.files[0]);
                  }}
                  className="border-2 border-dashed border-slate-300 hover:border-[var(--primary)] rounded-xl p-8 text-center bg-slate-50/70 hover:bg-blue-50/20 cursor-pointer transition-all group"
                >
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-blue-100 flex items-center justify-center text-[var(--primary)] group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="font-semibold text-[15px] mb-1 text-[var(--text-light)]">
                    Drop your resume here, or <span className="text-[var(--primary)] underline underline-offset-2">browse files</span>
                  </div>
                  <div className="text-[12.5px] text-[var(--text-light-mute)] flex items-center justify-center gap-2">
                    <span>Supports PDF and DOCX</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1 text-blue-600">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      AI Autofill Powered
                    </span>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".pdf,.docx"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                  />
                </div>

                {resumeStatus && (
                  <div className={`status-msg ${resumeStatus.type}`}>
                    {resumeStatus.msg}
                  </div>
                )}
              </div>

              {/* Review card if parsed */}
              {parsedPreview && (
                <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
                  <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                    Review parsed data
                  </h3>
                  <div className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                    This won't change your live portfolio until you click "Apply to portfolio". Edit anything below first if needed.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Name
                      </label>
                      <input
                        type="text"
                        value={parsedPreview.name || ''}
                        onChange={(e) => setParsedPreview({ ...parsedPreview, name: e.target.value })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Title
                      </label>
                      <input
                        type="text"
                        value={parsedPreview.title || ''}
                        onChange={(e) => setParsedPreview({ ...parsedPreview, title: e.target.value })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Email
                      </label>
                      <input
                        type="text"
                        value={parsedPreview.email || ''}
                        onChange={(e) => setParsedPreview({ ...parsedPreview, email: e.target.value })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={parsedPreview.phone || ''}
                        onChange={(e) => setParsedPreview({ ...parsedPreview, phone: e.target.value })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                      Location
                    </label>
                    <input
                      type="text"
                      value={parsedPreview.location || ''}
                      onChange={(e) => setParsedPreview({ ...parsedPreview, location: e.target.value })}
                      className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                      Summary / About
                    </label>
                    <textarea
                      value={parsedPreview.summary || ''}
                      onChange={(e) => setParsedPreview({ ...parsedPreview, summary: e.target.value })}
                      className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa] min-h-[90px]"
                    />
                  </div>

                  <div className="text-[13px] text-[var(--text-light-mute)] mb-4">
                    Found {(parsedPreview.experience || []).length} experience entries, {(parsedPreview.education || []).length} education entries, {(parsedPreview.skills || []).length} skills, and {(parsedPreview.projects || []).length} projects.
                  </div>

                  <div className="flex gap-2.5">
                    <button
                      onClick={applyParsedResume}
                      className="btn-admin primary flex items-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Apply to portfolio</span>
                    </button>
                    <button
                      onClick={() => setParsedPreview(null)}
                      className="btn-admin"
                    >
                      Discard
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 2: PROFILE ================= */}
          {activeTab === 'profile' && (
            <div>
              {/* Profile Card */}
              <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
                <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                  Profile
                </h3>
                <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                  The core info shown across your hero, about, and contact sections.
                </p>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Full name
                      </label>
                      <input
                        type="text"
                        value={data.profile.name || ''}
                        onChange={(e) => setData({
                          ...data,
                          profile: { ...data.profile, name: e.target.value }
                        })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Title / role
                      </label>
                      <input
                        type="text"
                        value={data.profile.title || ''}
                        onChange={(e) => setData({
                          ...data,
                          profile: { ...data.profile, title: e.target.value, headline: e.target.value }
                        })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                      Status line
                    </label>
                    <input
                      type="text"
                      value={data.profile.status || ''}
                      onChange={(e) => setData({
                        ...data,
                        profile: { ...data.profile, status: e.target.value }
                      })}
                      className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      placeholder="Open to opportunities"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                      Tagline (hero &amp; footer)
                    </label>
                    <textarea
                      value={data.profile.tagline || data.profile.shortIntro || ''}
                      onChange={(e) => setData({
                        ...data,
                        profile: { ...data.profile, tagline: e.target.value, shortIntro: e.target.value }
                      })}
                      className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa] min-h-[70px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                      About
                    </label>
                    <textarea
                      value={data.profile.about || data.profile.bio || ''}
                      onChange={(e) => setData({
                        ...data,
                        profile: { ...data.profile, about: e.target.value, bio: e.target.value }
                      })}
                      className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa] min-h-[120px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Email
                      </label>
                      <input
                        type="email"
                        value={data.profile.email || ''}
                        onChange={(e) => setData({
                          ...data,
                          profile: { ...data.profile, email: e.target.value }
                        })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={data.profile.phone || ''}
                        onChange={(e) => setData({
                          ...data,
                          profile: { ...data.profile, phone: e.target.value }
                        })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Location
                      </label>
                      <input
                        type="text"
                        value={data.profile.location || ''}
                        onChange={(e) => setData({
                          ...data,
                          profile: { ...data.profile, location: e.target.value }
                        })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        University
                      </label>
                      <input
                        type="text"
                        value={data.profile.university || data.profile.currentEducation || ''}
                        onChange={(e) => setData({
                          ...data,
                          profile: { ...data.profile, university: e.target.value, currentEducation: e.target.value }
                        })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn-admin primary flex items-center gap-1.5">
                    <Save className="w-4 h-4" />
                    <span>Save profile</span>
                  </button>
                  {profileMsg && <div className="status-msg ok">{profileMsg}</div>}
                </form>
              </div>

              {/* Social Links Card */}
              <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
                <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                  Social links
                </h3>
                <form onSubmit={handleSaveSocials} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        GitHub
                      </label>
                      <input
                        type="text"
                        placeholder="https://github.com/you"
                        value={data.profile.socials?.github || ''}
                        onChange={(e) => setData({
                          ...data,
                          profile: {
                            ...data.profile,
                            socials: { ...data.profile.socials, github: e.target.value }
                          }
                        })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        LinkedIn
                      </label>
                      <input
                        type="text"
                        placeholder="https://linkedin.com/in/you"
                        value={data.profile.socials?.linkedin || ''}
                        onChange={(e) => setData({
                          ...data,
                          profile: {
                            ...data.profile,
                            socials: { ...data.profile.socials, linkedin: e.target.value }
                          }
                        })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Twitter / X
                      </label>
                      <input
                        type="text"
                        placeholder="https://x.com/you"
                        value={data.profile.socials?.twitter || ''}
                        onChange={(e) => setData({
                          ...data,
                          profile: {
                            ...data.profile,
                            socials: { ...data.profile.socials, twitter: e.target.value }
                          }
                        })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                        Website
                      </label>
                      <input
                        type="text"
                        placeholder="https://yoursite.com"
                        value={data.profile.socials?.website || ''}
                        onChange={(e) => setData({
                          ...data,
                          profile: {
                            ...data.profile,
                            socials: { ...data.profile.socials, website: e.target.value }
                          }
                        })}
                        className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn-admin primary flex items-center gap-1.5">
                    <Save className="w-4 h-4" />
                    <span>Save links</span>
                  </button>
                  {socialsMsg && <div className="status-msg ok">{socialsMsg}</div>}
                </form>
              </div>

              {/* Highlight Stats Card */}
              <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
                <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                  Highlight stats
                </h3>
                <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                  Three quick numbers shown next to your About section, e.g. "10+ Projects shipped".
                </p>

                <form onSubmit={handleSaveStats} className="space-y-4">
                  {[0, 1, 2].map((i) => {
                    const currentStats = data.stats || data.profile.stats || [];
                    const s = currentStats[i] || { num: '', label: '' };
                    return (
                      <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                            Number {i + 1}
                          </label>
                          <input
                            type="text"
                            value={s.num}
                            onChange={(e) => {
                              const copy = [...currentStats];
                              copy[i] = { ...copy[i], num: e.target.value };
                              setData({ ...data, stats: copy });
                            }}
                            className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                            Label {i + 1}
                          </label>
                          <input
                            type="text"
                            value={s.label}
                            onChange={(e) => {
                              const copy = [...currentStats];
                              copy[i] = { ...copy[i], label: e.target.value };
                              setData({ ...data, stats: copy });
                            }}
                            className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                          />
                        </div>
                      </div>
                    );
                  })}

                  <button type="submit" className="btn-admin primary flex items-center gap-1.5">
                    <Save className="w-4 h-4" />
                    <span>Save stats</span>
                  </button>
                  {statsMsg && <div className="status-msg ok">{statsMsg}</div>}
                </form>
              </div>

            </div>
          )}

          {/* ================= TAB 3: EXPERIENCE ================= */}
          {activeTab === 'experience' && (
            <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
              <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                Experience
              </h3>
              <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                Add, edit, or remove entries. Changes save instantly.
              </p>

              {(data.experience || []).length === 0 ? (
                <div className="empty-state">Nothing here yet.</div>
              ) : (
                <div className="space-y-3.5 mb-5">
                  {data.experience.map((item, idx) => (
                    <div key={item.id || idx} className="item-card">
                      <div className="item-card-top flex items-center justify-between">
                        <strong className="text-[14.5px] font-semibold text-[var(--text-light)]">{item.role || 'Untitled Role'}</strong>
                        <div className="item-actions">
                          <button
                            onClick={() => removeExperience(idx)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-transparent hover:border-rose-200"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3">
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Role</label>
                          <input
                            type="text"
                            value={item.role || ''}
                            onChange={(e) => {
                              const list = [...data.experience];
                              list[idx] = { ...list[idx], role: e.target.value };
                              setData({ ...data, experience: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Company</label>
                          <input
                            type="text"
                            value={item.organization || ''}
                            onChange={(e) => {
                              const list = [...data.experience];
                              list[idx] = { ...list[idx], organization: e.target.value };
                              setData({ ...data, experience: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3">
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Start date</label>
                          <input
                            type="text"
                            value={item.startDate || ''}
                            onChange={(e) => {
                              const list = [...data.experience];
                              list[idx] = { ...list[idx], startDate: e.target.value };
                              setData({ ...data, experience: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">End date (or "Present")</label>
                          <input
                            type="text"
                            value={item.endDate || ''}
                            onChange={(e) => {
                              const list = [...data.experience];
                              list[idx] = { ...list[idx], endDate: e.target.value };
                              setData({ ...data, experience: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Description</label>
                        <textarea
                          value={item.description || ''}
                          onChange={(e) => {
                            const list = [...data.experience];
                            list[idx] = { ...list[idx], description: e.target.value };
                            setData({ ...data, experience: list });
                          }}
                          className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa] min-h-[70px]"
                        />
                      </div>

                      <button
                        onClick={() => commitData(data)}
                        className="btn-admin text-[12.5px] py-1.5 px-3.5 flex items-center gap-1.5"
                      >
                        <Save className="w-3.5 h-3.5 text-slate-500" />
                        <span>Save entry</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button onClick={addExperience} className="btn-admin primary flex items-center gap-1.5">
                <Plus className="w-4 h-4" />
                <span>Add Experience</span>
              </button>
            </div>
          )}

          {/* ================= TAB 4: EDUCATION ================= */}
          {activeTab === 'education' && (
            <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
              <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                Education
              </h3>
              <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                Add, edit, or remove entries. Changes save instantly.
              </p>

              {(data.education || []).length === 0 ? (
                <div className="empty-state">Nothing here yet.</div>
              ) : (
                <div className="space-y-3.5 mb-5">
                  {data.education.map((item, idx) => (
                    <div key={item.id || idx} className="item-card">
                      <div className="item-card-top flex items-center justify-between">
                        <strong className="text-[14.5px] font-semibold text-[var(--text-light)]">{item.degree || 'Untitled Degree'}</strong>
                        <div className="item-actions">
                          <button
                            onClick={() => removeEducation(idx)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-transparent hover:border-rose-200"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3">
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Degree</label>
                          <input
                            type="text"
                            value={item.degree || ''}
                            onChange={(e) => {
                              const list = [...data.education];
                              list[idx] = { ...list[idx], degree: e.target.value };
                              setData({ ...data, education: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">School</label>
                          <input
                            type="text"
                            value={item.institution || ''}
                            onChange={(e) => {
                              const list = [...data.education];
                              list[idx] = { ...list[idx], institution: e.target.value };
                              setData({ ...data, education: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3">
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Start date</label>
                          <input
                            type="text"
                            value={item.startYear || ''}
                            onChange={(e) => {
                              const list = [...data.education];
                              list[idx] = { ...list[idx], startYear: e.target.value };
                              setData({ ...data, education: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">End date</label>
                          <input
                            type="text"
                            value={item.endYear || ''}
                            onChange={(e) => {
                              const list = [...data.education];
                              list[idx] = { ...list[idx], endYear: e.target.value };
                              setData({ ...data, education: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Description</label>
                        <textarea
                          value={item.description || ''}
                          onChange={(e) => {
                            const list = [...data.education];
                            list[idx] = { ...list[idx], description: e.target.value };
                            setData({ ...data, education: list });
                          }}
                          className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa] min-h-[70px]"
                        />
                      </div>

                      <button
                        onClick={() => commitData(data)}
                        className="btn-admin text-[12.5px] py-1.5 px-3.5 flex items-center gap-1.5"
                      >
                        <Save className="w-3.5 h-3.5 text-slate-500" />
                        <span>Save entry</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button onClick={addEducation} className="btn-admin primary flex items-center gap-1.5">
                <Plus className="w-4 h-4" />
                <span>Add Education</span>
              </button>
            </div>
          )}

          {/* ================= TAB 5: SKILLS ================= */}
          {activeTab === 'skills' && (
            <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-display text-[18px] font-bold text-[var(--text-light)]">
                  Skills &amp; Technologies
                </h3>
                <button
                  onClick={addSkillCategory}
                  className="btn-admin primary flex items-center gap-1.5 text-[12.5px] py-1 px-3"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add category</span>
                </button>
              </div>
              <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                Group your skills into categories. Added skills immediately sync with your website toolkit.
              </p>

              {skillsMsg && (
                <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-[13px] flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{skillsMsg}</span>
                </div>
              )}

              {(data.skillCategories || []).length === 0 ? (
                <div className="empty-state">
                  <p className="mb-3 text-[14px] text-[var(--text-light-mute)]">No skill categories yet.</p>
                  <button onClick={addSkillCategory} className="btn-admin primary inline-flex items-center gap-1.5">
                    <Plus className="w-4 h-4" />
                    <span>Create First Category</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4 mb-5">
                  {(data.skillCategories || []).map((cat, idx) => {
                    const rawItems = Array.isArray(cat.items) ? cat.items : [];
                    const skillList = rawItems.map(it => typeof it === 'string' ? it.trim() : ((it as any)?.name || '').trim()).filter(Boolean);

                    return (
                      <div key={idx} className="item-card bg-[#faf9f6] border border-[#e5e2db] rounded-[10px] p-4">
                        <div className="item-card-top flex items-center justify-between mb-3 border-b border-[#e5e2db] pb-2.5">
                          <strong className="text-[15px] font-semibold text-[var(--text-light)]">
                            {cat.category || `Category ${idx + 1}`}
                          </strong>
                          <div className="item-actions flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => removeSkillCategory(idx)}
                              className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Delete Category"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="mb-3">
                          <label className="block text-[12px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono uppercase tracking-wider">
                            Category name
                          </label>
                          <input
                            type="text"
                            value={cat.category}
                            onChange={(e) => updateCategoryName(idx, e.target.value)}
                            onBlur={() => saveSkillCategories(data.skillCategories || [])}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-white font-medium"
                            placeholder="e.g. Programming Languages, AI / Machine Learning..."
                          />
                        </div>

                        <div className="mb-3">
                          <label className="block text-[12px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono uppercase tracking-wider">
                            Skills in this category ({skillList.length})
                          </label>

                          {skillList.length === 0 ? (
                            <p className="text-[12.5px] text-slate-400 italic mb-2 py-1">No skills added yet in this category.</p>
                          ) : (
                            <div className="flex flex-wrap gap-1.5 mb-2.5 p-2 bg-white rounded-[6px] border border-[var(--line-light)] min-h-[42px] items-center">
                              {skillList.map((skillName, sIdx) => (
                                <span
                                  key={sIdx}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#eceae2] text-[#2b2926] text-[12.5px] font-medium border border-[#dbd8ce] transition-colors hover:border-[#c5c1b4]"
                                >
                                  <span>{skillName}</span>
                                  <button
                                    type="button"
                                    onClick={() => removeSkillFromCategory(idx, sIdx)}
                                    className="text-[#8b877e] hover:text-rose-600 transition-colors p-0.5"
                                    title={`Remove ${skillName}`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Add skill input */}
                          <div className="flex gap-2 items-center">
                            <input
                              type="text"
                              value={newSkillInput[idx] || ''}
                              onChange={(e) => setNewSkillInput(prev => ({ ...prev, [idx]: e.target.value }))}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addSkillToCategory(idx, newSkillInput[idx] || '');
                                }
                              }}
                              placeholder="Type skill name &amp; press Enter (or comma-separate multiple)..."
                              className="flex-1 p-[7px_10px] border border-[var(--line-light)] rounded-[6px] text-[13px] bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => addSkillToCategory(idx, newSkillInput[idx] || '')}
                              className="btn-admin text-[12.5px] py-1.5 px-3 flex items-center gap-1 bg-white hover:bg-slate-50 border border-[var(--line-light)]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add</span>
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#eeebe3]">
                          <span className="text-[11.5px] text-slate-400 font-mono">
                            Auto-syncs with portfolio
                          </span>
                          <button
                            type="button"
                            onClick={() => saveSkillCategories(data.skillCategories || [])}
                            className="btn-admin text-[12px] py-1 px-3 flex items-center gap-1.5"
                          >
                            <Save className="w-3.5 h-3.5 text-slate-500" />
                            <span>Save Category</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <button onClick={addSkillCategory} className="btn-admin primary flex items-center gap-1.5">
                <Plus className="w-4 h-4" />
                <span>Add category</span>
              </button>
            </div>
          )}

          {/* ================= TAB 6: PROJECTS ================= */}
          {activeTab === 'projects' && (
            <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
              <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                Projects
              </h3>
              <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                Add, edit, or remove entries. Changes save instantly.
              </p>

              {(data.projects || []).length === 0 ? (
                <div className="empty-state">No projects added yet.</div>
              ) : (
                <div className="space-y-3.5 mb-5">
                  {data.projects.map((p, idx) => (
                    <div key={p.id || idx} className="item-card">
                      <div className="item-card-top flex items-center justify-between">
                        <strong className="text-[14.5px] font-semibold text-[var(--text-light)]">{p.title || 'Untitled Project'}</strong>
                        <div className="item-actions">
                          <button
                            onClick={() => removeProject(idx)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-transparent hover:border-rose-200"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Project name</label>
                        <input
                          type="text"
                          value={p.title || ''}
                          onChange={(e) => {
                            const list = [...data.projects];
                            list[idx] = { ...list[idx], title: e.target.value };
                            setData({ ...data, projects: list });
                          }}
                          className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                        />
                      </div>

                      <div className="mb-3">
                        <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Description</label>
                        <textarea
                          value={p.shortDescription || p.detailedDescription || ''}
                          onChange={(e) => {
                            const list = [...data.projects];
                            list[idx] = {
                              ...list[idx],
                              shortDescription: e.target.value,
                              detailedDescription: e.target.value
                            };
                            setData({ ...data, projects: list });
                          }}
                          className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa] min-h-[70px]"
                        />
                      </div>

                      <div className="mb-3">
                        <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Tech stack (comma separated)</label>
                        <input
                          type="text"
                          value={(p.technologies || []).join(', ')}
                          onChange={(e) => {
                            const list = [...data.projects];
                            list[idx] = {
                              ...list[idx],
                              technologies: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                            };
                            setData({ ...data, projects: list });
                          }}
                          className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3">
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">GitHub URL</label>
                          <input
                            type="text"
                            value={p.githubUrl || ''}
                            onChange={(e) => {
                              const list = [...data.projects];
                              list[idx] = { ...list[idx], githubUrl: e.target.value };
                              setData({ ...data, projects: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Live demo URL</label>
                          <input
                            type="text"
                            value={p.demoUrl || ''}
                            onChange={(e) => {
                              const list = [...data.projects];
                              list[idx] = { ...list[idx], demoUrl: e.target.value };
                              setData({ ...data, projects: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3">
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Image URL</label>
                          <input
                            type="text"
                            value={p.thumbnailUrl || ''}
                            onChange={(e) => {
                              const list = [...data.projects];
                              list[idx] = { ...list[idx], thumbnailUrl: e.target.value };
                              setData({ ...data, projects: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Status</label>
                          <input
                            type="text"
                            placeholder="e.g. Completed, In progress"
                            value={p.status || ''}
                            onChange={(e) => {
                              const list = [...data.projects];
                              list[idx] = { ...list[idx], status: e.target.value as any };
                              setData({ ...data, projects: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                      </div>

                      {/* Feature toggle */}
                      <div className="flex justify-between items-center py-2.5 border-b border-[var(--line-light)] mb-3">
                        <span className="text-[13px] text-[var(--text-light)]">
                          Feature this project (larger showcase)
                        </span>
                        <label className="switch">
                          <input
                            type="checkbox"
                            checked={Boolean(p.featured)}
                            onChange={(e) => {
                              const list = [...data.projects];
                              list[idx] = { ...list[idx], featured: e.target.checked };
                              setData({ ...data, projects: list });
                            }}
                          />
                          <span className="slider" />
                        </label>
                      </div>

                      <button
                        onClick={() => commitData(data)}
                        className="btn-admin text-[12.5px] py-1.5 px-3.5 flex items-center gap-1.5"
                      >
                        <Save className="w-3.5 h-3.5 text-slate-500" />
                        <span>Save entry</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button onClick={addProject} className="btn-admin primary flex items-center gap-1.5">
                <Plus className="w-4 h-4" />
                <span>Add Project</span>
              </button>
            </div>
          )}

          {/* ================= TAB 7: CERTIFICATIONS ================= */}
          {activeTab === 'certifications' && (
            <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
              <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                Certifications
              </h3>
              <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                Add, edit, or remove entries. Changes save instantly.
              </p>

              {(data.certifications || []).length === 0 ? (
                <div className="empty-state">No certifications added yet.</div>
              ) : (
                <div className="space-y-3.5 mb-5">
                  {data.certifications.map((c, idx) => (
                    <div key={c.id || idx} className="item-card">
                      <div className="item-card-top flex items-center justify-between">
                        <strong className="text-[14.5px] font-semibold text-[var(--text-light)]">{c.name || 'Untitled Certificate'}</strong>
                        <div className="item-actions">
                          <button
                            onClick={() => removeCertification(idx)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-transparent hover:border-rose-200"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Certificate name</label>
                        <input
                          type="text"
                          value={c.name || ''}
                          onChange={(e) => {
                            const list = [...data.certifications];
                            list[idx] = { ...list[idx], name: e.target.value };
                            setData({ ...data, certifications: list });
                          }}
                          className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3">
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Issuer</label>
                          <input
                            type="text"
                            value={c.issuingOrganization || ''}
                            onChange={(e) => {
                              const list = [...data.certifications];
                              list[idx] = { ...list[idx], issuingOrganization: e.target.value };
                              setData({ ...data, certifications: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12.5px] font-semibold mb-1 text-[var(--text-light-mute)] font-mono">Date</label>
                          <input
                            type="text"
                            value={c.issueDate || ''}
                            onChange={(e) => {
                              const list = [...data.certifications];
                              list[idx] = { ...list[idx], issueDate: e.target.value };
                              setData({ ...data, certifications: list });
                            }}
                            className="w-full p-[8px_10px] border border-[var(--line-light)] rounded-[6px] text-[13.5px] bg-[#fbfbfa]"
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => commitData(data)}
                        className="btn-admin text-[12.5px] py-1.5 px-3.5 flex items-center gap-1.5"
                      >
                        <Save className="w-3.5 h-3.5 text-slate-500" />
                        <span>Save entry</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button onClick={addCertification} className="btn-admin primary flex items-center gap-1.5">
                <Plus className="w-4 h-4" />
                <span>Add Certification</span>
              </button>
            </div>
          )}

          {/* ================= TAB 8: THEME CUSTOMIZE ================= */}
          {activeTab === 'theme' && (
            <div>
              <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
                <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                  Colors
                </h3>
                <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                  Pick a primary accent and secondary highlight color used across the site.
                </p>

                <div className="flex gap-4 mb-5">
                  <div>
                    <input
                      type="color"
                      value={data.theme?.primary || '#3d6bff'}
                      onChange={(e) => {
                        const newColor = e.target.value;
                        document.documentElement.style.setProperty('--primary', newColor);
                        setData({
                          ...data,
                          theme: { ...data.theme, primary: newColor, accent: data.theme?.accent || '#ffb74a' }
                        });
                      }}
                      className="w-11 h-9 border border-[var(--line-light)] rounded-[6px] p-0.5 bg-white cursor-pointer"
                    />
                    <div className="text-[11.5px] text-center mt-1 text-[var(--text-light-mute)] font-mono">
                      Primary
                    </div>
                  </div>

                  <div>
                    <input
                      type="color"
                      value={data.theme?.accent || '#ffb74a'}
                      onChange={(e) => {
                        const newColor = e.target.value;
                        document.documentElement.style.setProperty('--accent', newColor);
                        setData({
                          ...data,
                          theme: { ...data.theme, primary: data.theme?.primary || '#3d6bff', accent: newColor }
                        });
                      }}
                      className="w-11 h-9 border border-[var(--line-light)] rounded-[6px] p-0.5 bg-white cursor-pointer"
                    />
                    <div className="text-[11.5px] text-center mt-1 text-[var(--text-light-mute)] font-mono">
                      Accent
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => commitData(data)}
                  className="btn-admin primary flex items-center gap-1.5"
                >
                  <Palette className="w-4 h-4" />
                  <span>Apply colors</span>
                </button>
              </div>

              <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
                <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                  Section visibility
                </h3>
                <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                  Sections with no content are hidden automatically. You can also force-hide a section here.
                </p>

                <div className="space-y-1">
                  <div className="flex justify-between items-center py-2.5 border-b border-[var(--line-light)]">
                    <span className="text-[14px]">Education</span>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={!data.hideEducation}
                        onChange={(e) => commitData({ ...data, hideEducation: !e.target.checked })}
                      />
                      <span className="slider" />
                    </label>
                  </div>
                  <div className="flex justify-between items-center py-2.5 border-b border-[var(--line-light)]">
                    <span className="text-[14px]">Certifications</span>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={!data.hideCertifications}
                        onChange={(e) => commitData({ ...data, hideCertifications: !e.target.checked })}
                      />
                      <span className="slider" />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 9: SETTINGS ================= */}
          {activeTab === 'settings' && (
            <div>
              {/* Password change */}
              <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
                <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                  Change admin password
                </h3>
                <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                  This password protects the admin dashboard. Note: for a real production site, password checks like this happen on a server.
                </p>

                <form onSubmit={handleChangePassword} className="space-y-3.5 max-w-md">
                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                      New password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold mb-1.5 text-[var(--text-light-mute)] font-mono">
                      Confirm new password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full p-[10px_12px] border border-[var(--line-light)] rounded-[7px] text-[14px] bg-[#fbfbfa]"
                    />
                  </div>

                  <button type="submit" className="btn-admin primary flex items-center gap-1.5">
                    <Save className="w-4 h-4" />
                    <span>Update password</span>
                  </button>

                  {passwordMsg && (
                    <div className={`status-msg ${passwordMsg.type}`}>
                      {passwordMsg.msg}
                    </div>
                  )}
                </form>
              </div>

              {/* Reset portfolio */}
              <div className="bg-white border border-[var(--line-light)] rounded-[12px] p-[26px] mb-[22px] shadow-sm">
                <h3 className="font-display text-[18px] font-bold mb-1 text-[var(--text-light)]">
                  Reset portfolio
                </h3>
                <p className="text-[13px] text-[var(--text-light-mute)] mb-[18px]">
                  Clears all content back to placeholder defaults. This cannot be undone.
                </p>

                <button onClick={handleResetPortfolio} className="btn-admin danger flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset all content</span>
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
