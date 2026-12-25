import React, { useState } from 'react';
import { Sparkles, Check, X, CheckCircle2, Briefcase, GraduationCap, Cpu, FolderGit2, Award, Trophy, User, RotateCcw, Sliders, Info, Image as ImageIcon } from 'lucide-react';
export const ResumeDiffReview = ({ currentData, extractedData, newResumeMeta, onApplyChanges, onCancel }) => {
    // Navigation section
    const [activeDiffTab, setActiveDiffTab] = useState('all');
    // ============================================================
    // 1. PROFILE DIFF CHOICES
    // ============================================================
    const pCurr = currentData.profile || {};
    const pNew = extractedData.personal || {};
    const [profileChoices, setProfileChoices] = useState({
        name: pNew.name && pNew.name !== pCurr.name ? 'new' : 'previous',
        title: pNew.title && pNew.title !== pCurr.title ? 'new' : 'previous',
        headline: pNew.headline && pNew.headline !== pCurr.headline ? 'new' : 'previous',
        email: pNew.email && pNew.email !== pCurr.email ? 'new' : 'previous',
        phone: pNew.phone && pNew.phone !== pCurr.phone ? 'new' : 'previous',
        location: pNew.location && pNew.location !== pCurr.location ? 'new' : 'previous',
        bio: (pNew.bio || pNew.shortIntro) && (pNew.bio || pNew.shortIntro) !== (pCurr.bio || pCurr.about) ? 'new' : 'previous',
        currentEducation: pNew.currentEducation && pNew.currentEducation !== pCurr.currentEducation ? 'new' : 'previous'
    });
    // Profile fields definition
    const profileFields = [
        {
            key: 'name',
            label: 'Full Name',
            prevVal: pCurr.name || '',
            newVal: pNew.name || ''
        },
        {
            key: 'title',
            label: 'Job Title / Role',
            prevVal: pCurr.title || '',
            newVal: pNew.title || ''
        },
        {
            key: 'headline',
            label: 'Headline',
            prevVal: pCurr.headline || '',
            newVal: pNew.headline || pNew.title || ''
        },
        {
            key: 'email',
            label: 'Email Address',
            prevVal: pCurr.email || '',
            newVal: pNew.email || ''
        },
        {
            key: 'phone',
            label: 'Phone Number',
            prevVal: pCurr.phone || '',
            newVal: pNew.phone || ''
        },
        {
            key: 'location',
            label: 'Location',
            prevVal: pCurr.location || '',
            newVal: pNew.location || ''
        },
        {
            key: 'bio',
            label: 'Summary / Bio',
            prevVal: pCurr.bio || pCurr.about || '',
            newVal: pNew.bio || pNew.shortIntro || ''
        },
        {
            key: 'currentEducation',
            label: 'Current Academic Focus',
            prevVal: pCurr.currentEducation || '',
            newVal: pNew.currentEducation || ''
        }
    ];
    // ============================================================
    // 2. EXPERIENCE DIFF CHOICES
    // ============================================================
    const prevExpList = currentData.experience || [];
    const newExpList = extractedData.experience || [];
    // Existing experiences to keep (IDs)
    const [selectedPrevExp, setSelectedPrevExp] = useState(new Set(prevExpList.map((e, idx) => e.id || `prev-exp-${idx}`)));
    // New experiences from resume to accept (index/key)
    const [selectedNewExp, setSelectedNewExp] = useState(new Set(newExpList.map((_, idx) => idx)));
    // ============================================================
    // 3. EDUCATION DIFF CHOICES
    // ============================================================
    const prevEduList = currentData.education || [];
    const newEduList = extractedData.education || [];
    const [selectedPrevEdu, setSelectedPrevEdu] = useState(new Set(prevEduList.map((e, idx) => e.id || `prev-edu-${idx}`)));
    const [selectedNewEdu, setSelectedNewEdu] = useState(new Set(newEduList.map((_, idx) => idx)));
    // ============================================================
    // 4. SKILLS DIFF CHOICES
    // ============================================================
    // Gather unique skill names from previous version
    const prevSkillNames = [];
    if (currentData.skillCategories && currentData.skillCategories.length > 0) {
        currentData.skillCategories.forEach((cat) => {
            (cat.items || []).forEach((item) => {
                const val = typeof item === 'string' ? item.trim() : (item?.name || '').trim();
                if (val && !prevSkillNames.some(s => s.toLowerCase() === val.toLowerCase())) {
                    prevSkillNames.push(val);
                }
            });
        });
    }
    (currentData.skills || []).forEach((s) => {
        const val = s?.name?.trim();
        if (val && !prevSkillNames.some(existing => existing.toLowerCase() === val.toLowerCase())) {
            prevSkillNames.push(val);
        }
    });
    // Skills extracted from resume
    const newSkillNames = [];
    (extractedData.skills || []).forEach((s) => {
        const n = typeof s === 'string' ? s.trim() : (s?.name || '').trim();
        if (n && !newSkillNames.includes(n)) {
            newSkillNames.push(n);
        }
    });
    const prevSkillSetLower = new Set(prevSkillNames.map((s) => s.toLowerCase()));
    const newSkillSetLower = new Set(newSkillNames.map((s) => s.toLowerCase()));
    // Categorize: added, common, previous-only
    const addedSkills = newSkillNames.filter((s) => !prevSkillSetLower.has(s.toLowerCase()));
    const commonSkills = prevSkillNames.filter((s) => newSkillSetLower.has(s.toLowerCase()));
    const previousOnlySkills = prevSkillNames.filter((s) => !newSkillSetLower.has(s.toLowerCase()));
    // User selection of added skills
    const [selectedAddedSkills, setSelectedAddedSkills] = useState(new Set(addedSkills));
    // User selection of previous-only skills to retain
    const [selectedPreviousOnlySkills, setSelectedPreviousOnlySkills] = useState(new Set(previousOnlySkills));
    // ============================================================
    // 5. PROJECTS DIFF CHOICES
    // ============================================================
    const prevProjects = currentData.projects || [];
    const newProjects = extractedData.projects || [];
    const [selectedPrevProjects, setSelectedPrevProjects] = useState(new Set(prevProjects.map((p, idx) => p.id || `prev-proj-${idx}`)));
    const [selectedNewProjects, setSelectedNewProjects] = useState(new Set(newProjects.map((_, idx) => idx)));
    // Preserve and customize project cover images when uploading resume
    const [preserveProjectImages, setPreserveProjectImages] = useState(true);
    const [projectImageMapping, setProjectImageMapping] = useState({});
    const getMatchingPrevProject = (proj) => {
        if (!proj.title)
            return undefined;
        const clean = proj.title.toLowerCase().trim();
        return prevProjects.find((ep) => {
            const epClean = (ep.title || '').toLowerCase().trim();
            return epClean === clean ||
                ep.id === proj.id ||
                (clean.length > 3 && epClean.includes(clean)) ||
                (epClean.length > 3 && clean.includes(epClean));
        });
    };
    // ============================================================
    // 6. CERTIFICATIONS DIFF CHOICES
    // ============================================================
    const prevCerts = currentData.certifications || [];
    const newCerts = extractedData.certifications || [];
    const [selectedPrevCerts, setSelectedPrevCerts] = useState(new Set(prevCerts.map((c, idx) => c.id || `prev-cert-${idx}`)));
    const [selectedNewCerts, setSelectedNewCerts] = useState(new Set(newCerts.map((_, idx) => idx)));
    // ============================================================
    // 7. ACHIEVEMENTS DIFF CHOICES
    // ============================================================
    const prevAchievements = currentData.achievements || [];
    const newAchievements = extractedData.achievements || [];
    const [selectedPrevAchievements, setSelectedPrevAchievements] = useState(new Set(prevAchievements.map((a, idx) => a.id || `prev-ach-${idx}`)));
    const [selectedNewAchievements, setSelectedNewAchievements] = useState(new Set(newAchievements.map((_, idx) => idx)));
    // ============================================================
    // PRESET ACTION HANDLERS
    // ============================================================
    const handleAcceptAllNew = () => {
        // Set all profile fields to 'new' if new value exists
        const updatedProf = { ...profileChoices };
        profileFields.forEach((f) => {
            if (f.newVal.trim())
                updatedProf[f.key] = 'new';
        });
        setProfileChoices(updatedProf);
        // Accept all new experiences and replace previous if new are provided
        if (newExpList.length > 0) {
            setSelectedNewExp(new Set(newExpList.map((_, i) => i)));
            setSelectedPrevExp(new Set()); // replace with new
        }
        // Accept all new education and replace previous if new provided
        if (newEduList.length > 0) {
            setSelectedNewEdu(new Set(newEduList.map((_, i) => i)));
            setSelectedPrevEdu(new Set());
        }
        // Skills: accept all new and discard previous-only
        setSelectedAddedSkills(new Set(addedSkills));
        setSelectedPreviousOnlySkills(new Set());
        // Projects: accept new
        if (newProjects.length > 0) {
            setSelectedNewProjects(new Set(newProjects.map((_, i) => i)));
        }
        // Certifications: accept new
        if (newCerts.length > 0) {
            setSelectedNewCerts(new Set(newCerts.map((_, i) => i)));
        }
        // Achievements: accept all new and replace previous if new provided
        if (newAchievements.length > 0) {
            setSelectedNewAchievements(new Set(newAchievements.map((_, i) => i)));
            setSelectedPrevAchievements(new Set());
        }
    };
    const handleSmartMerge = () => {
        // Profile: accept new if provided
        const updatedProf = { ...profileChoices };
        profileFields.forEach((f) => {
            if (f.newVal.trim() && f.newVal !== f.prevVal) {
                updatedProf[f.key] = 'new';
            }
        });
        setProfileChoices(updatedProf);
        // Keep all previous experiences + add all new experiences
        setSelectedPrevExp(new Set(prevExpList.map((e, idx) => e.id || `prev-exp-${idx}`)));
        setSelectedNewExp(new Set(newExpList.map((_, i) => i)));
        // Keep previous education + add new
        setSelectedPrevEdu(new Set(prevEduList.map((e, idx) => e.id || `prev-edu-${idx}`)));
        setSelectedNewEdu(new Set(newEduList.map((_, i) => i)));
        // Skills: Keep all previous + add all new
        setSelectedAddedSkills(new Set(addedSkills));
        setSelectedPreviousOnlySkills(new Set(previousOnlySkills));
        // Projects: Keep previous + add new
        setSelectedPrevProjects(new Set(prevProjects.map((p, idx) => p.id || `prev-proj-${idx}`)));
        setSelectedNewProjects(new Set(newProjects.map((_, i) => i)));
        // Certifications: Keep previous + add new
        setSelectedPrevCerts(new Set(prevCerts.map((c, idx) => c.id || `prev-cert-${idx}`)));
        setSelectedNewCerts(new Set(newCerts.map((_, i) => i)));
        // Achievements: Keep previous + add new
        setSelectedPrevAchievements(new Set(prevAchievements.map((a, idx) => a.id || `prev-ach-${idx}`)));
        setSelectedNewAchievements(new Set(newAchievements.map((_, i) => i)));
    };
    const handleKeepAllPrevious = () => {
        // Profile: all previous
        const updatedProf = { ...profileChoices };
        profileFields.forEach((f) => {
            updatedProf[f.key] = 'previous';
        });
        setProfileChoices(updatedProf);
        // Keep previous exp, reject new
        setSelectedPrevExp(new Set(prevExpList.map((e, idx) => e.id || `prev-exp-${idx}`)));
        setSelectedNewExp(new Set());
        // Keep previous edu, reject new
        setSelectedPrevEdu(new Set(prevEduList.map((e, idx) => e.id || `prev-edu-${idx}`)));
        setSelectedNewEdu(new Set());
        // Skills: reject new, keep all previous
        setSelectedAddedSkills(new Set());
        setSelectedPreviousOnlySkills(new Set(previousOnlySkills));
        // Projects: keep previous
        setSelectedPrevProjects(new Set(prevProjects.map((p, idx) => p.id || `prev-proj-${idx}`)));
        setSelectedNewProjects(new Set());
        // Certs: keep previous
        setSelectedPrevCerts(new Set(prevCerts.map((c, idx) => c.id || `prev-cert-${idx}`)));
        setSelectedNewCerts(new Set());
        // Achievements: keep previous
        setSelectedPrevAchievements(new Set(prevAchievements.map((a, idx) => a.id || `prev-ach-${idx}`)));
        setSelectedNewAchievements(new Set());
    };
    // ============================================================
    // APPLY MERGED DATA ACCORDING TO USER'S CHOICES
    // ============================================================
    const handleConfirmApply = () => {
        const merged = { ...currentData };
        // 1. Merge Profile
        merged.profile = {
            ...pCurr,
            name: profileChoices.name === 'new' && pNew.name ? pNew.name : pCurr.name,
            title: profileChoices.title === 'new' && pNew.title ? pNew.title : pCurr.title,
            headline: profileChoices.headline === 'new' && (pNew.headline || pNew.title)
                ? pNew.headline || pNew.title || ''
                : pCurr.headline,
            email: profileChoices.email === 'new' && pNew.email ? pNew.email : pCurr.email,
            phone: profileChoices.phone === 'new' && pNew.phone ? pNew.phone : pCurr.phone,
            location: profileChoices.location === 'new' && pNew.location ? pNew.location : pCurr.location,
            bio: profileChoices.bio === 'new' && (pNew.bio || pNew.shortIntro)
                ? pNew.bio || pNew.shortIntro || ''
                : pCurr.bio || pCurr.about || '',
            about: profileChoices.bio === 'new' && (pNew.bio || pNew.shortIntro)
                ? pNew.bio || pNew.shortIntro || ''
                : pCurr.about || pCurr.bio || '',
            shortIntro: profileChoices.bio === 'new' && (pNew.shortIntro || pNew.headline)
                ? pNew.shortIntro || pNew.headline || ''
                : pCurr.shortIntro,
            currentEducation: profileChoices.currentEducation === 'new' && pNew.currentEducation
                ? pNew.currentEducation
                : pCurr.currentEducation
        };
        // 2. Merge Experience
        const keptPrevExp = prevExpList.filter((e, idx) => selectedPrevExp.has(e.id || `prev-exp-${idx}`));
        const acceptedNewExp = newExpList
            .filter((_, idx) => selectedNewExp.has(idx))
            .map((e, idx) => ({
            ...e,
            id: e.id || `exp-new-${Date.now()}-${idx}`,
            order: keptPrevExp.length + idx + 1,
            visible: true
        }));
        merged.experience = [...keptPrevExp, ...acceptedNewExp];
        // 3. Merge Education
        const keptPrevEdu = prevEduList.filter((e, idx) => selectedPrevEdu.has(e.id || `prev-edu-${idx}`));
        const acceptedNewEdu = newEduList
            .filter((_, idx) => selectedNewEdu.has(idx))
            .map((e, idx) => ({
            ...e,
            id: e.id || `edu-new-${Date.now()}-${idx}`,
            order: keptPrevEdu.length + idx + 1
        }));
        merged.education = [...keptPrevEdu, ...acceptedNewEdu];
        // 4. Merge Skills
        const finalSkillNames = [
            ...commonSkills,
            ...previousOnlySkills.filter((s) => selectedPreviousOnlySkills.has(s)),
            ...addedSkills.filter((s) => selectedAddedSkills.has(s))
        ];
        // Map into structured SkillItems
        const finalSkillsList = finalSkillNames.map((name, idx) => {
            // Find original skill item if exists
            const existing = (currentData.skills || []).find((s) => s.name?.toLowerCase() === name.toLowerCase()) ||
                (extractedData.skills || []).find((s) => (s.name || s)?.toLowerCase() === name.toLowerCase());
            return {
                id: existing?.id || `sk-${idx + 1}`,
                name,
                category: existing?.category || 'Other Technologies',
                proficiency: existing?.proficiency || 'Proficient',
                featured: idx < 8,
                order: idx + 1
            };
        });
        merged.skills = finalSkillsList;
        // Preserve existing category structure from currentData.skillCategories
        const existingCats = Array.isArray(currentData.skillCategories) ? [...currentData.skillCategories] : [];
        const updatedCats = existingCats.map(c => ({
            category: c.category,
            items: (c.items || []).filter(item => {
                const n = typeof item === 'string' ? item.trim() : item?.name?.trim();
                return finalSkillNames.some(fn => fn.toLowerCase() === n?.toLowerCase());
            })
        }));
        // Add any newly accepted skills into their matching category or appropriate category
        finalSkillNames.forEach(name => {
            const isAlreadyInCat = updatedCats.some(c => (c.items || []).some(it => (typeof it === 'string' ? it.trim() : it?.name?.trim())?.toLowerCase() === name.toLowerCase()));
            if (!isAlreadyInCat) {
                const skillObj = finalSkillsList.find(s => s.name.toLowerCase() === name.toLowerCase());
                const targetCatName = skillObj?.category || 'Other Technologies';
                let targetCat = updatedCats.find(c => c.category.toLowerCase() === targetCatName.toLowerCase());
                if (!targetCat) {
                    targetCat = { category: targetCatName, items: [] };
                    updatedCats.push(targetCat);
                }
                targetCat.items.push(name);
            }
        });
        merged.skillCategories = updatedCats.filter(c => (c.items || []).length > 0);
        // 5. Merge Projects - preserving existing customized images & URLs
        const acceptedNewProjects = newProjects
            .filter((_, idx) => selectedNewProjects.has(idx))
            .map((p, idx) => {
            const matchingPrev = getMatchingPrevProject(p);
            const mappedImg = projectImageMapping[idx];
            const finalThumb = preserveProjectImages
                ? (mappedImg !== undefined ? mappedImg : (matchingPrev?.thumbnailUrl || p.thumbnailUrl || ''))
                : (p.thumbnailUrl || '');
            const finalImages = preserveProjectImages && matchingPrev?.images && matchingPrev.images.length > 0
                ? matchingPrev.images
                : (p.images || []);
            const safeSlug = p.slug || matchingPrev?.slug || (p.title || 'project').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
            const mergedSections = Array.isArray(matchingPrev?.sections) && matchingPrev.sections.length > 0
                ? matchingPrev.sections
                : (Array.isArray(p.sections) && p.sections.length > 0
                    ? p.sections
                    : [
                        { id: 'overview', title: 'Overview', blocks: [{ type: 'paragraph', text: p.shortDescription || p.detailedDescription || p.title || '' }] },
                        ...(Array.isArray(p.features) && p.features.length > 0
                            ? [{ id: 'key-features', title: 'Key Features', blocks: [{ type: 'list', items: p.features }] }]
                            : [])
                    ]);
            return {
                ...p,
                id: matchingPrev?.id || p.id || `proj-new-${Date.now()}-${idx}`,
                slug: safeSlug,
                thumbnailUrl: finalThumb,
                images: finalImages,
                sections: mergedSections,
                githubUrl: p.githubUrl || matchingPrev?.githubUrl || '',
                demoUrl: p.demoUrl || matchingPrev?.demoUrl || '',
                displayDate: p.displayDate || matchingPrev?.displayDate || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                readingTime: p.readingTime || matchingPrev?.readingTime || '3 min read',
                role: p.role || matchingPrev?.role || 'Creator',
                featured: matchingPrev?.featured ?? (idx < 3),
                order: idx + 1
            };
        });
        // Don't duplicate projects that were already updated from the new resume
        const acceptedTitles = new Set(acceptedNewProjects.map((p) => (p.title || '').toLowerCase().trim()));
        const acceptedIds = new Set(acceptedNewProjects.map((p) => p.id));
        const keptPrevProjects = prevProjects.filter((p, idx) => selectedPrevProjects.has(p.id || `prev-proj-${idx}`) &&
            !acceptedTitles.has((p.title || '').toLowerCase().trim()) &&
            !acceptedIds.has(p.id));
        merged.projects = [...acceptedNewProjects, ...keptPrevProjects];
        // 6. Merge Certifications
        const keptPrevCerts = prevCerts.filter((c, idx) => selectedPrevCerts.has(c.id || `prev-cert-${idx}`));
        const acceptedNewCerts = newCerts
            .filter((_, idx) => selectedNewCerts.has(idx))
            .map((c, idx) => ({
            ...c,
            id: c.id || `cert-new-${Date.now()}-${idx}`,
            order: keptPrevCerts.length + idx + 1
        }));
        merged.certifications = [...keptPrevCerts, ...acceptedNewCerts];
        // 7. Merge Achievements (deduplicating matching titles)
        const normalizeAchKey = (val) => String(val || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        const keptPrevAchievements = prevAchievements.filter((a, idx) => selectedPrevAchievements.has(a.id || `prev-ach-${idx}`));
        const existingAchKeys = new Set(keptPrevAchievements.map((a) => normalizeAchKey(a.title)));
        const acceptedNewAchievements = [];
        newAchievements
            .filter((_, idx) => selectedNewAchievements.has(idx))
            .forEach((a, idx) => {
            const key = normalizeAchKey(a.title);
            if (!key || existingAchKeys.has(key))
                return;
            existingAchKeys.add(key);
            acceptedNewAchievements.push({
                ...a,
                id: a.id || `ach-new-${Date.now()}-${idx}`,
                order: keptPrevAchievements.length + acceptedNewAchievements.length + 1
            });
        });
        merged.achievements = [...keptPrevAchievements, ...acceptedNewAchievements].map((a, idx) => ({
            ...a,
            order: idx + 1
        }));
        // 8. Update resume version metadata
        if (newResumeMeta?.fileName) {
            const todayFormatted = new Date().toLocaleDateString('en-US', {
                month: 'short',
                year: 'numeric'
            });
            merged.resume = {
                pdfUrl: newResumeMeta.fileUrl || currentData.resume?.pdfUrl || '/api/resume/download-active',
                lastUpdated: todayFormatted,
                fileSize: typeof newResumeMeta.fileSize === 'number'
                    ? `${Math.round(newResumeMeta.fileSize / 1024)} KB`
                    : newResumeMeta.fileSize || '150 KB'
            };
        }
        onApplyChanges(merged);
    };
    // Difference counters
    const changedProfileCount = profileFields.filter((f) => f.newVal.trim() && f.newVal.trim() !== f.prevVal.trim()).length;
    return (<div className="bg-white border border-slate-200 rounded-2xl overflow-hidden mb-8 shadow-sm">
      {/* ================= HEADER BAR ================= */}
      <div className="bg-[#0B1120] text-white p-6 border-b border-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-[#2563EB] text-white">
                <Sliders className="w-5 h-5"/>
              </span>
              <div>
                <h3 className="font-display text-[19px] font-bold text-white flex items-center gap-2">
                  Resume Changes &amp; Comparison
                  <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-[#2563EB]/20 text-[#60A5FA] border border-[#3B82F6]/30 font-semibold">
                    Review Mode
                  </span>
                </h3>
                <p className="text-[12.5px] text-slate-300 mt-0.5">
                  Compare the contents currently live on your website with the extracted resume data. Choose which changes to accept or reject before saving.
                </p>
              </div>
            </div>
            {newResumeMeta?.fileName && (<div className="mt-2.5 text-xs text-slate-400 flex items-center gap-2 font-mono">
                <span>File: <strong className="text-white">{newResumeMeta.fileName}</strong></span>
                {newResumeMeta.fileSize && <span>• {newResumeMeta.fileSize}</span>}
              </div>)}
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleSmartMerge} className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center gap-1.5 transition-colors cursor-pointer" title="Keep existing content and seamlessly append newly discovered items from the resume">
              <Sparkles className="w-3.5 h-3.5 text-white"/>
              <span>Smart Merge (Recommended)</span>
            </button>
            <button type="button" onClick={handleAcceptAllNew} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#131B2E] hover:bg-[#1A243B] text-white border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer" title="Replace all website fields with the extracted resume data">
              <Check className="w-3.5 h-3.5 text-[#60A5FA]"/>
              <span>Accept All New</span>
            </button>
            <button type="button" onClick={handleKeepAllPrevious} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#131B2E] hover:bg-[#1A243B] text-white border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer" title="Keep all current live content and decline resume changes">
              <RotateCcw className="w-3.5 h-3.5 text-[#60A5FA]"/>
              <span>Keep All Previous</span>
            </button>
          </div>
        </div>

        {/* Change stats bar */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3.5 border-t border-white/10 text-xs">
          <span className="text-slate-400">Detected:</span>
          {changedProfileCount > 0 && (<span className="px-2 py-0.5 rounded-md bg-white/10 text-white font-mono text-[11px] border border-white/10">
              {changedProfileCount} Profile updates
            </span>)}
          {newExpList.length > 0 && (<span className="px-2 py-0.5 rounded-md bg-[#2563EB]/20 text-[#60A5FA] font-mono text-[11px] border border-[#3B82F6]/30">
              {newExpList.length} Experience in resume
            </span>)}
          {newEduList.length > 0 && (<span className="px-2 py-0.5 rounded-md bg-white/10 text-white font-mono text-[11px] border border-white/10">
              {newEduList.length} Education in resume
            </span>)}
          {addedSkills.length > 0 && (<span className="px-2 py-0.5 rounded-md bg-[#2563EB]/20 text-[#60A5FA] font-mono text-[11px] border border-[#3B82F6]/30">
              {addedSkills.length} New skills found
            </span>)}
          {newProjects.length > 0 && (<span className="px-2 py-0.5 rounded-md bg-white/10 text-white font-mono text-[11px] border border-white/10">
              {newProjects.length} Projects in resume
            </span>)}
          {newAchievements.length > 0 && (<span className="px-2 py-0.5 rounded-md bg-[#2563EB]/20 text-[#60A5FA] font-mono text-[11px] border border-[#3B82F6]/30">
              {newAchievements.length} Achievements in resume
            </span>)}
        </div>
      </div>

      {/* ================= TAB NAVIGATION ================= */}
      <div className="flex items-center gap-1 px-6 pt-3 border-b border-slate-200 bg-[#F6F7F9] overflow-x-auto">
        {[
            { id: 'all', label: 'All Sections' },
            { id: 'profile', label: `Profile (${changedProfileCount})`, icon: User },
            { id: 'experience', label: `Experience (${newExpList.length})`, icon: Briefcase },
            { id: 'education', label: `Education (${newEduList.length})`, icon: GraduationCap },
            { id: 'skills', label: `Skills (+${addedSkills.length})`, icon: Cpu },
            { id: 'projects', label: `Projects (${newProjects.length})`, icon: FolderGit2 },
            { id: 'achievements', label: `Achievements (${newAchievements.length})`, icon: Trophy },
            { id: 'certifications', label: `Certifications (${newCerts.length})`, icon: Award }
        ].map((tab) => {
            const isActive = activeDiffTab === tab.id;
            const Icon = tab.icon;
            return (<button key={tab.id} type="button" onClick={() => setActiveDiffTab(tab.id)} className={`px-3.5 py-2 text-xs font-semibold rounded-t-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${isActive
                    ? 'bg-white text-[#0F172A] border-t-2 border-t-[#2563EB] border-x border-slate-200 font-bold'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-white/60'}`}>
              {Icon && <Icon className="w-3.5 h-3.5"/>}
              <span>{tab.label}</span>
            </button>);
        })}
      </div>

      {/* ================= CONTENT CONTAINER ================= */}
      <div className="p-6 max-h-[68vh] overflow-y-auto space-y-8 bg-[#F6F7F9]">

        {/* ---------------- 1. PROFILE SECTION ---------------- */}
        {(activeDiffTab === 'all' || activeDiffTab === 'profile') && (<section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#2563EB]"/>
                <h4 className="font-display text-[16px] font-bold text-[#0F172A]">
                  Profile & Contact Information
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => {
                const next = { ...profileChoices };
                profileFields.forEach((f) => {
                    if (f.newVal)
                        next[f.key] = 'new';
                });
                setProfileChoices(next);
            }} className="text-xs text-[#2563EB] hover:underline font-semibold cursor-pointer">
                  Accept all new profile fields
                </button>
                <span className="text-slate-300">|</span>
                <button type="button" onClick={() => {
                const next = { ...profileChoices };
                profileFields.forEach((f) => (next[f.key] = 'previous'));
                setProfileChoices(next);
            }} className="text-xs text-slate-500 hover:underline font-medium cursor-pointer">
                  Keep previous
                </button>
              </div>
            </div>

            <div className="space-y-3.5">
              {profileFields.map((field) => {
                const isDifferent = field.newVal.trim() !== '' &&
                    field.newVal.trim() !== field.prevVal.trim();
                const choice = profileChoices[field.key];
                return (<div key={field.key} className={`p-3.5 rounded-xl border transition-colors ${isDifferent
                        ? choice === 'new'
                            ? 'border-[#2563EB] bg-blue-50/50'
                            : 'border-slate-300 bg-slate-50'
                        : 'border-slate-200 bg-white'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#0F172A] font-mono">
                          {field.label}
                        </span>
                        {isDifferent ? (<span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#2563EB] text-white font-semibold">
                            Changed
                          </span>) : (<span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200">
                            Unchanged
                          </span>)}
                      </div>

                      {/* Choice selector */}
                      {isDifferent && (<div className="inline-flex rounded-lg p-0.5 bg-slate-200/70 text-xs font-medium">
                          <button type="button" onClick={() => setProfileChoices({ ...profileChoices, [field.key]: 'previous' })} className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${choice === 'previous'
                            ? 'bg-[#0F172A] text-white font-semibold'
                            : 'text-slate-600 hover:text-[#0F172A]'}`}>
                            Keep Previous
                          </button>
                          <button type="button" onClick={() => setProfileChoices({ ...profileChoices, [field.key]: 'new' })} className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${choice === 'new'
                            ? 'bg-[#2563EB] text-white font-semibold'
                            : 'text-slate-600 hover:text-[#0F172A]'}`}>
                            Accept New
                          </button>
                        </div>)}
                    </div>

                    {/* Side-by-side or comparison values */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs mt-1.5">
                      {/* Previous Value */}
                      <div onClick={() => isDifferent && setProfileChoices({ ...profileChoices, [field.key]: 'previous' })} className={`p-2.5 rounded-lg border transition-colors ${choice === 'previous'
                        ? 'border-[#0F172A] bg-white'
                        : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'} ${isDifferent ? 'cursor-pointer' : ''}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">
                            Previous Live Content
                          </span>
                          {choice === 'previous' && (<span className="flex items-center gap-1 text-[10px] font-bold text-[#0F172A]">
                              <Check className="w-3 h-3"/> Selected
                            </span>)}
                        </div>
                        <div className="text-[13px] text-[#0F172A] break-words whitespace-pre-wrap font-medium">
                          {field.prevVal || <span className="italic text-slate-400">Empty</span>}
                        </div>
                      </div>

                      {/* New Extracted Value */}
                      <div onClick={() => isDifferent && setProfileChoices({ ...profileChoices, [field.key]: 'new' })} className={`p-2.5 rounded-lg border transition-colors ${choice === 'new'
                        ? 'border-[#2563EB] bg-blue-50/70'
                        : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300'} ${isDifferent ? 'cursor-pointer' : ''}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono text-[#2563EB] uppercase font-semibold">
                            New Resume Extracted
                          </span>
                          {choice === 'new' && (<span className="flex items-center gap-1 text-[10px] font-bold text-[#2563EB]">
                              <Check className="w-3 h-3"/> Selected
                            </span>)}
                        </div>
                        <div className="text-[13px] text-[#0F172A] break-words whitespace-pre-wrap font-medium">
                          {field.newVal || <span className="italic text-slate-400">Not in resume</span>}
                        </div>
                      </div>
                    </div>
                  </div>);
            })}
            </div>
          </section>)}

        {/* ---------------- 2. EXPERIENCE SECTION ---------------- */}
        {(activeDiffTab === 'all' || activeDiffTab === 'experience') && (<section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#2563EB]"/>
                <h4 className="font-display text-[16px] font-bold text-[#0F172A]">
                  Work Experience
                </h4>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button type="button" onClick={() => setSelectedNewExp(new Set(newExpList.map((_, i) => i)))} className="text-[#2563EB] hover:underline font-semibold cursor-pointer">
                  Select all new
                </button>
                <span className="text-slate-300">|</span>
                <button type="button" onClick={() => setSelectedNewExp(new Set())} className="text-slate-500 hover:underline font-medium cursor-pointer">
                  Deselect all new
                </button>
              </div>
            </div>

            {/* Newly Extracted Experiences */}
            <div className="mb-6">
              <div className="text-xs font-semibold text-[#0F172A] mb-2.5 flex items-center justify-between">
                <span>Extracted from Resume ({newExpList.length} items):</span>
                <span className="text-[11px] text-slate-500">Check items you want to add or replace</span>
              </div>

              {newExpList.length === 0 ? (<div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
                  No experience entries detected in this resume document.
                </div>) : (<div className="space-y-3">
                  {newExpList.map((exp, idx) => {
                    const isChecked = selectedNewExp.has(idx);
                    return (<div key={idx} onClick={() => {
                            const next = new Set(selectedNewExp);
                            if (isChecked)
                                next.delete(idx);
                            else
                                next.add(idx);
                            setSelectedNewExp(next);
                        }} className={`p-4 rounded-xl border transition-colors cursor-pointer ${isChecked
                            ? 'border-[#2563EB] bg-blue-50/40'
                            : 'border-slate-200 bg-slate-50 opacity-60 hover:opacity-100'}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <input type="checkbox" checked={isChecked} onChange={() => { }} className="mt-1 w-4 h-4 accent-[#2563EB] rounded border-slate-300 cursor-pointer"/>
                            <div>
                              <div className="font-semibold text-[#0F172A] text-sm flex items-center gap-2">
                                <span>{exp.role || 'Role'}</span>
                                <span className="text-slate-400">@</span>
                                <span className="text-[#0F172A]">{exp.organization || 'Company'}</span>
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] border border-blue-200 font-semibold">
                                  NEW FROM RESUME
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 font-mono">
                                <span>{exp.startDate || ''} – {exp.endDate || 'Present'}</span>
                                {exp.location && <span>• {exp.location}</span>}
                              </div>
                              {exp.description && (<p className="text-xs text-slate-600 mt-2 leading-relaxed">
                                  {exp.description}
                                </p>)}
                              {exp.responsibilities && exp.responsibilities.length > 0 && (<ul className="mt-2 text-xs text-slate-600 list-disc list-inside space-y-1">
                                  {exp.responsibilities.map((r, rIdx) => (<li key={rIdx}>{r}</li>))}
                                </ul>)}
                            </div>
                          </div>
                          <span className={`text-xs font-semibold px-2 py-1 rounded-md ${isChecked
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-slate-200 text-slate-600'}`}>
                            {isChecked ? 'Accepted' : 'Skipped'}
                          </span>
                        </div>
                      </div>);
                })}
                </div>)}
            </div>

            {/* Currently Live Experiences */}
            {prevExpList.length > 0 && (<div className="pt-4 border-t border-slate-200">
                <div className="text-xs font-semibold text-[#0F172A] mb-2.5 flex items-center justify-between">
                  <span>Currently Live on Website ({prevExpList.length} items):</span>
                  <span className="text-[11px] text-slate-500">Uncheck to remove or replace</span>
                </div>
                <div className="space-y-2">
                  {prevExpList.map((exp, idx) => {
                    const idKey = exp.id || `prev-exp-${idx}`;
                    const isChecked = selectedPrevExp.has(idKey);
                    return (<div key={idKey} onClick={() => {
                            const next = new Set(selectedPrevExp);
                            if (isChecked)
                                next.delete(idKey);
                            else
                                next.add(idKey);
                            setSelectedPrevExp(next);
                        }} className={`p-3 rounded-lg border text-xs flex items-center justify-between transition-colors cursor-pointer ${isChecked
                            ? 'border-slate-200 bg-white text-[#0F172A]'
                            : 'border-slate-200 bg-slate-50 text-slate-400 line-through'}`}>
                        <div className="flex items-center gap-2.5">
                          <input type="checkbox" checked={isChecked} onChange={() => { }} className="w-3.5 h-3.5 accent-[#2563EB] rounded border-slate-300"/>
                          <div>
                            <span className="font-semibold">{exp.role}</span> at <span>{exp.organization}</span>
                            <span className="text-slate-500 ml-2 font-mono">({exp.startDate} – {exp.endDate})</span>
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-slate-500">
                          {isChecked ? 'Keep in portfolio' : 'Remove'}
                        </span>
                      </div>);
                })}
                </div>
              </div>)}
          </section>)}

        {/* ---------------- 3. EDUCATION SECTION ---------------- */}
        {(activeDiffTab === 'all' || activeDiffTab === 'education') && (<section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#2563EB]"/>
                <h4 className="font-display text-[16px] font-bold text-[#0F172A]">
                  Education & Academic Credentials
                </h4>
              </div>
            </div>

            {/* Extracted Education */}
            <div className="mb-5">
              <div className="text-xs font-semibold text-[#0F172A] mb-2">
                Extracted from Resume ({newEduList.length}):
              </div>
              {newEduList.length === 0 ? (<div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500">
                  No education entries detected in resume.
                </div>) : (<div className="space-y-3">
                  {newEduList.map((edu, idx) => {
                    const isChecked = selectedNewEdu.has(idx);
                    return (<div key={idx} onClick={() => {
                            const next = new Set(selectedNewEdu);
                            if (isChecked)
                                next.delete(idx);
                            else
                                next.add(idx);
                            setSelectedNewEdu(next);
                        }} className={`p-4 rounded-xl border transition-colors cursor-pointer ${isChecked
                            ? 'border-[#2563EB] bg-blue-50/40'
                            : 'border-slate-200 bg-slate-50 opacity-60'}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <input type="checkbox" checked={isChecked} onChange={() => { }} className="mt-1 w-4 h-4 accent-[#2563EB] rounded border-slate-300"/>
                            <div>
                              <div className="font-semibold text-[#0F172A] text-sm">
                                {edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}
                              </div>
                              <div className="text-xs text-slate-700 font-medium mt-0.5">
                                {edu.institution}
                              </div>
                              <div className="text-xs text-slate-500 mt-1 font-mono">
                                {edu.startYear} – {edu.endYear} {edu.grade ? `• Grade: ${edu.grade}` : ''}
                              </div>
                            </div>
                          </div>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${isChecked ? 'bg-[#2563EB] text-white' : 'bg-slate-200 text-slate-600'}`}>
                            {isChecked ? 'Accepted' : 'Skipped'}
                          </span>
                        </div>
                      </div>);
                })}
                </div>)}
            </div>

            {/* Currently Live Education */}
            {prevEduList.length > 0 && (<div className="pt-4 border-t border-slate-200">
                <div className="text-xs font-semibold text-[#0F172A] mb-2">
                  Currently Live on Website ({prevEduList.length}):
                </div>
                <div className="space-y-2">
                  {prevEduList.map((edu, idx) => {
                    const idKey = edu.id || `prev-edu-${idx}`;
                    const isChecked = selectedPrevEdu.has(idKey);
                    return (<div key={idKey} onClick={() => {
                            const next = new Set(selectedPrevEdu);
                            if (isChecked)
                                next.delete(idKey);
                            else
                                next.add(idKey);
                            setSelectedPrevEdu(next);
                        }} className={`p-3 rounded-lg border text-xs flex items-center justify-between transition-colors cursor-pointer ${isChecked
                            ? 'border-slate-200 bg-white'
                            : 'border-slate-200 bg-slate-50 text-slate-400 line-through'}`}>
                        <div className="flex items-center gap-2">
                          <input type="checkbox" checked={isChecked} onChange={() => { }} className="w-3.5 h-3.5 accent-[#2563EB] rounded border-slate-300"/>
                          <span>
                            <strong>{edu.degree}</strong> – {edu.institution} ({edu.startYear} – {edu.endYear})
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500">
                          {isChecked ? 'Keep' : 'Remove'}
                        </span>
                      </div>);
                })}
                </div>
              </div>)}
          </section>)}

        {/* ---------------- 4. SKILLS SECTION ---------------- */}
        {(activeDiffTab === 'all' || activeDiffTab === 'skills') && (<section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#2563EB]"/>
                <h4 className="font-display text-[16px] font-bold text-[#0F172A]">
                  Skills & Technical Toolkit
                </h4>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button type="button" onClick={() => setSelectedAddedSkills(new Set(addedSkills))} className="text-[#2563EB] hover:underline font-semibold cursor-pointer">
                  Accept all new skills
                </button>
                <span className="text-slate-300">|</span>
                <button type="button" onClick={() => setSelectedAddedSkills(new Set())} className="text-slate-500 hover:underline font-medium cursor-pointer">
                  Skip all new
                </button>
              </div>
            </div>

            {/* Added Skills from Resume */}
            <div className="mb-5">
              <div className="text-xs font-semibold text-[#0F172A] mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]"/>
                <span>Newly Discovered Skills in Resume ({addedSkills.length}):</span>
              </div>
              {addedSkills.length === 0 ? (<div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-500">
                  All skills in this resume are already listed on your website.
                </div>) : (<div className="flex flex-wrap gap-2">
                  {addedSkills.map((skill, idx) => {
                    const isSelected = selectedAddedSkills.has(skill);
                    return (<button key={`${skill}-${idx}`} type="button" onClick={() => {
                            const next = new Set(selectedAddedSkills);
                            if (isSelected)
                                next.delete(skill);
                            else
                                next.add(skill);
                            setSelectedAddedSkills(next);
                        }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${isSelected
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-slate-100 text-slate-400 border border-slate-200 line-through'}`}>
                        {isSelected ? <Check className="w-3 h-3 text-white"/> : <X className="w-3 h-3"/>}
                        <span>{skill}</span>
                      </button>);
                })}
                </div>)}
            </div>

            {/* Common Skills */}
            {commonSkills.length > 0 && (<div className="mb-5">
                <div className="text-xs font-semibold text-slate-600 mb-2">
                  Present in Both Resume & Website ({commonSkills.length}):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {commonSkills.map((skill, idx) => (<span key={`${skill}-${idx}`} className="px-2.5 py-1 rounded-md text-xs bg-slate-100 text-[#0F172A] border border-slate-200 font-medium">
                      {skill}
                    </span>))}
                </div>
              </div>)}

            {/* Previous Only Skills */}
            {previousOnlySkills.length > 0 && (<div>
                <div className="text-xs font-semibold text-slate-600 mb-2 flex items-center justify-between">
                  <span>Previously Listed on Website (Not mentioned in this resume):</span>
                  <span className="text-[11px] text-slate-500">Click to keep or prune</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {previousOnlySkills.map((skill, idx) => {
                    const isKept = selectedPreviousOnlySkills.has(skill);
                    return (<button key={`${skill}-${idx}`} type="button" onClick={() => {
                            const next = new Set(selectedPreviousOnlySkills);
                            if (isKept)
                                next.delete(skill);
                            else
                                next.add(skill);
                            setSelectedPreviousOnlySkills(next);
                        }} className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer ${isKept
                            ? 'bg-[#0F172A] text-white'
                            : 'bg-slate-100 text-slate-400 border border-slate-200 line-through'}`}>
                        {isKept && <Check className="w-3 h-3 text-[#60A5FA]"/>}
                        <span>{skill}</span>
                      </button>);
                })}
                </div>
              </div>)}
          </section>)}

        {/* ---------------- 5. PROJECTS SECTION ---------------- */}
        {(activeDiffTab === 'all' || activeDiffTab === 'projects') && (<section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-[#2563EB]"/>
                <h4 className="font-display text-[16px] font-bold text-[#0F172A]">
                  Projects &amp; Case Studies
                </h4>
              </div>
            </div>

            {/* KEEP CHANGES IN PROJECT IMAGES PROMINENT CONTROLLER */}
            <div className="p-4 rounded-xl bg-[#0B1120] text-white border border-white/10 mb-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                    <ImageIcon className="w-5 h-5 text-white"/>
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                      <span>Keep Changes in Project Images</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#2563EB]/20 text-[#60A5FA] border border-[#3B82F6]/30 font-semibold">
                        {preserveProjectImages ? 'PROTECTED' : 'DISABLED'}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-slate-300 mt-0.5 leading-relaxed">
                      Maintains your uploaded project cover images, screenshots, and custom media when updating project descriptions and skills from your new resume.
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer shrink-0 self-end sm:self-center">
                  <input type="checkbox" checked={preserveProjectImages} onChange={(e) => setPreserveProjectImages(e.target.checked)} className="sr-only peer"/>
                  <div className="w-11 h-6 bg-white/25 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2563EB]"></div>
                </label>
              </div>
            </div>

            {/* Resume Projects */}
            <div className="mb-5">
              <div className="text-xs font-semibold text-[#0F172A] mb-2 flex items-center justify-between">
                <span>Extracted from Resume ({newProjects.length}):</span>
                <span className="text-[11px] text-slate-500 font-normal">
                  Select projects to update on your website
                </span>
              </div>
              {newProjects.length === 0 ? (<div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500">
                  No projects detected in this resume document.
                </div>) : (<div className="space-y-3">
                  {newProjects.map((proj, idx) => {
                    const isChecked = selectedNewProjects.has(idx);
                    const matchingPrev = getMatchingPrevProject(proj);
                    const mappedImg = projectImageMapping[idx];
                    const activeImage = mappedImg !== undefined ? mappedImg : (matchingPrev?.thumbnailUrl || proj.thumbnailUrl || '');
                    return (<div key={idx} className={`p-4 rounded-xl border transition-colors ${isChecked
                            ? 'border-[#2563EB] bg-white'
                            : 'border-slate-200 bg-slate-50 opacity-60'}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 cursor-pointer flex-1" onClick={() => {
                            const next = new Set(selectedNewProjects);
                            if (isChecked)
                                next.delete(idx);
                            else
                                next.add(idx);
                            setSelectedNewProjects(next);
                        }}>
                            <input type="checkbox" checked={isChecked} onChange={() => { }} className="mt-1 w-4 h-4 rounded border-slate-300 cursor-pointer accent-[#2563EB]"/>
                            <div className="flex-1">
                              <div className="font-bold text-[#0F172A] text-sm">
                                {proj.title}
                              </div>
                              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                {proj.shortDescription || proj.detailedDescription}
                              </p>
                              {proj.technologies && proj.technologies.length > 0 && (<div className="flex flex-wrap gap-1 mt-2">
                                  {proj.technologies.map((t, tIdx) => (<span key={tIdx} className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-[#0F172A] font-mono font-medium border border-slate-200">
                                      {t}
                                    </span>))}
                                </div>)}
                            </div>
                          </div>

                          <span onClick={() => {
                            const next = new Set(selectedNewProjects);
                            if (isChecked)
                                next.delete(idx);
                            else
                                next.add(idx);
                            setSelectedNewProjects(next);
                        }} className={`text-xs font-semibold px-2.5 py-1 rounded-md shrink-0 cursor-pointer ${isChecked
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-slate-200 text-slate-600'}`}>
                            {isChecked ? 'Accepted' : 'Skipped'}
                          </span>
                        </div>

                        {/* Image Preview & Selector for keeping changes in project image */}
                        {isChecked && (<div className="mt-3 pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-9 rounded bg-[#0B1120] border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center">
                                {activeImage ? (<img src={activeImage} alt="" className="w-full h-full object-cover"/>) : (<ImageIcon className="w-4 h-4 text-slate-400"/>)}
                              </div>
                              <div className="text-xs">
                                <span className="font-semibold text-[#0F172A] block">
                                  {activeImage ? 'Cover image preserved' : 'No image associated'}
                                </span>
                                <span className="text-[11px] text-slate-500 truncate block max-w-[200px] sm:max-w-xs">
                                  {matchingPrev?.title ? `Linked with: ${matchingPrev.title}` : (activeImage ? 'Custom URL' : 'None')}
                                </span>
                              </div>
                            </div>

                            {/* Dropdown to reassign or keep project image */}
                            <div className="flex items-center gap-2">
                              <label className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
                                Image Source:
                              </label>
                              <select value={activeImage} onChange={(e) => {
                                setProjectImageMapping((prev) => ({
                                    ...prev,
                                    [idx]: e.target.value
                                }));
                            }} className="text-xs px-2.5 py-1.5 rounded-md bg-white border border-slate-300 text-[#0F172A] font-medium focus:outline-none focus:border-[#2563EB] cursor-pointer max-w-[210px] truncate">
                                {matchingPrev?.thumbnailUrl && (<option value={matchingPrev.thumbnailUrl}>
                                    Keep current ({matchingPrev.title})
                                  </option>)}
                                {prevProjects
                                .filter((p) => p.thumbnailUrl && p.thumbnailUrl !== matchingPrev?.thumbnailUrl)
                                .map((p, pIdx) => (<option key={pIdx} value={p.thumbnailUrl}>
                                      From: {p.title}
                                    </option>))}
                                <option value="">No cover image</option>
                              </select>
                            </div>
                          </div>)}
                      </div>);
                })}
                </div>)}
            </div>

            {/* Currently Live Projects */}
            {prevProjects.length > 0 && (<div className="pt-4 border-t border-slate-200">
                <div className="text-xs font-semibold text-[#0F172A] mb-2 flex items-center justify-between">
                  <span>Currently Live on Website ({prevProjects.length}):</span>
                  <span className="text-[11px] text-slate-500 font-normal">
                    Projects with cover images are preserved automatically
                  </span>
                </div>
                <div className="space-y-2">
                  {prevProjects.map((proj, idx) => {
                    const idKey = proj.id || `prev-proj-${idx}`;
                    const isChecked = selectedPrevProjects.has(idKey);
                    return (<div key={idKey} onClick={() => {
                            const next = new Set(selectedPrevProjects);
                            if (isChecked)
                                next.delete(idKey);
                            else
                                next.add(idKey);
                            setSelectedPrevProjects(next);
                        }} className={`p-3 rounded-lg border text-xs flex items-center justify-between transition-colors cursor-pointer ${isChecked
                            ? 'border-slate-200 bg-white hover:border-[#2563EB]'
                            : 'border-slate-200 bg-slate-50 text-slate-400 line-through'}`}>
                        <div className="flex items-center gap-3 min-w-0">
                          <input type="checkbox" checked={isChecked} onChange={() => { }} className="w-3.5 h-3.5 rounded border-slate-300 accent-[#2563EB]"/>
                          <div className="w-8 h-6 rounded bg-[#0B1120] border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center">
                            {proj.thumbnailUrl ? (<img src={proj.thumbnailUrl} alt="" className="w-full h-full object-cover"/>) : (<ImageIcon className="w-3 h-3 text-slate-400"/>)}
                          </div>
                          <span className="font-semibold text-[#0F172A] truncate">{proj.title}</span>
                          {proj.thumbnailUrl && (<span className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-[#0F172A] border border-slate-200">
                              Has cover image
                            </span>)}
                        </div>
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${isChecked ? 'bg-slate-100 text-[#0F172A]' : 'text-slate-400'}`}>
                          {isChecked ? 'Keep' : 'Remove'}
                        </span>
                      </div>);
                })}
                </div>
              </div>)}
          </section>)}

        {/* ---------------- 6. CERTIFICATIONS SECTION ---------------- */}
        {(activeDiffTab === 'all' || activeDiffTab === 'certifications') && (<section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#2563EB]"/>
                <h4 className="font-display text-[16px] font-bold text-[#0F172A]">
                  Certifications & Honors
                </h4>
              </div>
            </div>

            {/* Extracted Certs */}
            <div className="mb-5">
              <div className="text-xs font-semibold text-[#0F172A] mb-2">
                Extracted from Resume ({newCerts.length}):
              </div>
              {newCerts.length === 0 ? (<div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500">
                  No certifications detected in this resume document.
                </div>) : (<div className="space-y-3">
                  {newCerts.map((c, idx) => {
                    const isChecked = selectedNewCerts.has(idx);
                    return (<div key={idx} onClick={() => {
                            const next = new Set(selectedNewCerts);
                            if (isChecked)
                                next.delete(idx);
                            else
                                next.add(idx);
                            setSelectedNewCerts(next);
                        }} className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${isChecked
                            ? 'border-[#2563EB] bg-blue-50/40'
                            : 'border-slate-200 bg-slate-50 opacity-60'}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-2.5">
                            <input type="checkbox" checked={isChecked} onChange={() => { }} className="mt-0.5 w-4 h-4 accent-[#2563EB] rounded border-slate-300"/>
                            <div>
                              <div className="font-semibold text-[#0F172A] text-xs">
                                {c.name}
                              </div>
                              <div className="text-xs text-slate-700 font-medium">
                                {c.issuingOrganization}
                              </div>
                              {c.issueDate && (<div className="text-[11px] text-slate-500 font-mono">
                                  Issued: {c.issueDate}
                                </div>)}
                            </div>
                          </div>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${isChecked ? 'bg-[#2563EB] text-white' : 'bg-slate-200 text-slate-600'}`}>
                            {isChecked ? 'Accepted' : 'Skipped'}
                          </span>
                        </div>
                      </div>);
                })}
                </div>)}
            </div>

            {/* Currently Live Certs */}
            {prevCerts.length > 0 && (<div className="pt-4 border-t border-slate-200">
                <div className="text-xs font-semibold text-[#0F172A] mb-2">
                  Currently Live on Website ({prevCerts.length}):
                </div>
                <div className="space-y-2">
                  {prevCerts.map((c, idx) => {
                    const idKey = c.id || `prev-cert-${idx}`;
                    const isChecked = selectedPrevCerts.has(idKey);
                    return (<div key={idKey} onClick={() => {
                            const next = new Set(selectedPrevCerts);
                            if (isChecked)
                                next.delete(idKey);
                            else
                                next.add(idKey);
                            setSelectedPrevCerts(next);
                        }} className={`p-3 rounded-lg border text-xs flex items-center justify-between transition-colors cursor-pointer ${isChecked
                            ? 'border-slate-200 bg-white'
                            : 'border-slate-200 bg-slate-50 text-slate-400 line-through'}`}>
                        <div className="flex items-center gap-2">
                          <input type="checkbox" checked={isChecked} onChange={() => { }} className="w-3.5 h-3.5 accent-[#2563EB] rounded border-slate-300"/>
                          <span>
                            <strong>{c.name}</strong> ({c.issuingOrganization})
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500">
                          {isChecked ? 'Keep' : 'Remove'}
                        </span>
                      </div>);
                })}
                </div>
              </div>)}
          </section>)}

        {/* ---------------- 7. ACHIEVEMENTS SECTION ---------------- */}
        {(activeDiffTab === 'all' || activeDiffTab === 'achievements') && (<section className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#2563EB]"/>
                <h4 className="font-display text-[16px] font-bold text-[#0F172A]">
                  Achievements &amp; Awards
                </h4>
              </div>
              {newAchievements.length > 0 && (<div className="flex items-center gap-2 text-xs">
                  <button type="button" onClick={() => setSelectedNewAchievements(new Set(newAchievements.map((_, i) => i)))} className="text-[#2563EB] hover:underline font-semibold cursor-pointer">
                    Select all new
                  </button>
                  <span className="text-slate-300">|</span>
                  <button type="button" onClick={() => setSelectedNewAchievements(new Set())} className="text-slate-500 hover:underline font-medium cursor-pointer">
                    Deselect all new
                  </button>
                </div>)}
            </div>

            {/* Extracted Achievements */}
            <div className="mb-5">
              <div className="text-xs font-semibold text-[#0F172A] mb-2">
                Extracted from Resume ({newAchievements.length}):
              </div>
              {newAchievements.length === 0 ? (<div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500">
                  No achievements detected in this resume document.
                </div>) : (<div className="space-y-3">
                  {newAchievements.map((ach, idx) => {
                    const isChecked = selectedNewAchievements.has(idx);
                    return (<div key={idx} onClick={() => {
                            const next = new Set(selectedNewAchievements);
                            if (isChecked)
                                next.delete(idx);
                            else
                                next.add(idx);
                            setSelectedNewAchievements(next);
                        }} className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${isChecked
                            ? 'border-[#2563EB] bg-blue-50/40'
                            : 'border-slate-200 bg-slate-50 opacity-60'}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 flex-1">
                            <input type="checkbox" checked={isChecked} onChange={() => { }} className="mt-0.5 w-4 h-4 accent-[#2563EB] rounded border-slate-300"/>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-[#0F172A] text-xs">
                                  {ach.title}
                                </span>
                                {ach.positionOrResult && (<span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] border border-blue-200 font-semibold">
                                    {ach.positionOrResult}
                                  </span>)}
                              </div>
                              {(ach.organization || ach.date) && (<div className="text-[11px] text-slate-600 mt-0.5 font-mono">
                                  {[ach.organization, ach.date].filter(Boolean).join(' • ')}
                                </div>)}
                              {ach.description && (<p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                                  {ach.description}
                                </p>)}
                            </div>
                          </div>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-md shrink-0 ${isChecked ? 'bg-[#2563EB] text-white' : 'bg-slate-200 text-slate-600'}`}>
                            {isChecked ? 'Accepted' : 'Skipped'}
                          </span>
                        </div>
                      </div>);
                })}
                </div>)}
            </div>

            {/* Currently Live Achievements */}
            {prevAchievements.length > 0 && (<div className="pt-4 border-t border-slate-200">
                <div className="text-xs font-semibold text-[#0F172A] mb-2">
                  Currently Live on Website ({prevAchievements.length}):
                </div>
                <div className="space-y-2">
                  {prevAchievements.map((ach, idx) => {
                    const idKey = ach.id || `prev-ach-${idx}`;
                    const isChecked = selectedPrevAchievements.has(idKey);
                    return (<div key={idKey} onClick={() => {
                            const next = new Set(selectedPrevAchievements);
                            if (isChecked)
                                next.delete(idKey);
                            else
                                next.add(idKey);
                            setSelectedPrevAchievements(next);
                        }} className={`p-3 rounded-lg border text-xs flex items-center justify-between transition-colors cursor-pointer ${isChecked
                            ? 'border-slate-200 bg-white'
                            : 'border-slate-200 bg-slate-50 text-slate-400 line-through'}`}>
                        <div className="flex items-center gap-2 min-w-0">
                          <input type="checkbox" checked={isChecked} onChange={() => { }} className="w-3.5 h-3.5 accent-[#2563EB] rounded border-slate-300"/>
                          <span className="truncate">
                            <strong>{ach.title}</strong>
                            {ach.organization ? ` (${ach.organization})` : ''}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 shrink-0 ml-2">
                          {isChecked ? 'Keep' : 'Remove'}
                        </span>
                      </div>);
                })}
                </div>
              </div>)}
          </section>)}

      </div>

      {/* ================= STICKY FOOTER ACTIONS ================= */}
      <div className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 sticky bottom-0 z-10">
        <div className="text-xs text-slate-600 flex items-center gap-2">
          <Info className="w-4 h-4 text-[#2563EB] shrink-0"/>
          <span>
            Changes will be merged and updated on your live portfolio immediately upon clicking apply.
          </span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button type="button" onClick={onCancel} className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-semibold text-[#0F172A] bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer">
            Discard & Cancel
          </button>
          <button type="button" onClick={handleConfirmApply} className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors flex items-center justify-center gap-2 cursor-pointer">
            <CheckCircle2 className="w-4 h-4"/>
            <span>Apply Selected Changes</span>
          </button>
        </div>
      </div>
    </div>);
};
