import { INITIAL_PORTFOLIO_DATA } from '../data/initialData';
import { auth } from '../firebase';
import { loadPortfolioFromFirestore, savePortfolioToFirestore, submitContactMessageToFirestore } from './firebaseStore';
import { markdownToSections } from '../utils/readme';
const LOCAL_STORAGE_KEY = 'portfolio_cms_data_cache';
const AUTH_TOKEN_KEY = 'portfolio_admin_token';

function parseReadmeSections(readmeText) {
    if (!readmeText)
        return { summary: '', features: [], sections: [] };
    const clean = readmeText
        .replace(/!\[.*?\]\(.*?\)/g, '')
        .replace(/\[!\[.*?\]\(.*?\)\]\(.*?\)/g, '')
        .replace(/<img[^>]*>/gi, '')
        .replace(/<[^>]+>/g, ' ');
    const lines = clean.split('\n');
    const summaryParts = [];
    const features = [];
    let inFeatures = false;
    let inCode = false;
    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (line.startsWith('```')) {
            inCode = !inCode;
            continue;
        }
        if (inCode)
            continue;
        if (/^#{1,3}\s+/.test(line)) {
            const heading = line.replace(/^#{1,3}\s+/, '').toLowerCase();
            inFeatures = /feature|highlight|capabilit|key/.test(heading);
            continue;
        }
        if (!line || /^[-=*_]{3,}$/.test(line))
            continue;
        if (inFeatures && /^[-*•]\s+/.test(line)) {
            const item = line.replace(/^[-*•]\s+/, '').replace(/\*\*/g, '').replace(/`/g, '').trim();
            if (item && features.length < 10)
                features.push(item);
            continue;
        }
        if (summaryParts.length < 3 && !/^[-*•]\s+/.test(line) && !line.startsWith('|')) {
            const text = line.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '').replace(/`/g, '').trim();
            if (text.length > 20)
                summaryParts.push(text);
        }
    }
    const summary = summaryParts.join(' ').slice(0, 500).trim();
    const sections = [];
    if (summary) {
        sections.push({
            id: 'overview',
            title: 'Overview',
            blocks: [{ type: 'paragraph', text: summary }],
        });
    }
    if (features.length > 0) {
        sections.push({
            id: 'key-features',
            title: 'Key Features',
            blocks: [{ type: 'list', items: features }],
        });
    }
    return { summary, features, sections };
}

function normalizeUrl(raw) {
    const val = String(raw || '').trim();
    if (!val)
        return '';
    if (/^https?:\/\//i.test(val))
        return val;
    if (/^www\./i.test(val) || val.includes('.'))
        return `https://${val}`;
    return val;
}

function parseGitHubRepoTarget(input) {
    const cleaned = String(input || '')
        .trim()
        .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
        .replace(/^github\.com\//i, '')
        .split(/[?#]/)[0]
        .replace(/\/+$/, '');
    const parts = cleaned.split('/').filter(Boolean);
    if (parts.length < 2)
        return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');
    if (!owner || !repo)
        return null;
    return { owner, repo };
}

async function fetchGitHubRepoDirect(url) {
    const target = parseGitHubRepoTarget(url);
    if (!target) {
        return { success: false, error: 'Invalid GitHub repository URL. Use https://github.com/owner/repo or owner/repo.' };
    }
    const { owner, repo } = target;
    const ghRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
    if (!ghRes.ok) {
        return {
            success: false,
            error: ghRes.status === 404
                ? `Repository "${owner}/${repo}" was not found or is private.`
                : `GitHub API error (${ghRes.status}): ${ghRes.statusText || 'Rate limit exceeded'}`
        };
    }
    const ghData = await ghRes.json();
    let readmeText = '';
    try {
        const readmeRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`, {
            headers: { Accept: 'application/vnd.github.raw+json' }
        });
        if (readmeRes.ok) {
            readmeText = await readmeRes.text();
        }
    }
    catch {
        // Fallback if README endpoint unavailable
    }
    if (!readmeText) {
        const branches = [ghData.default_branch || 'main', 'main', 'master'];
        for (const b of branches) {
            try {
                const rawRes = await fetch(`https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${b}/README.md`);
                if (rawRes.ok) {
                    readmeText = await rawRes.text();
                    break;
                }
            }
            catch { }
        }
    }
    const { summary, features, sections: fallbackParsed } = parseReadmeSections(readmeText);
    const fullSections = markdownToSections(readmeText, {
        owner,
        repo,
        branch: ghData.default_branch || 'main',
    });
    const sections = fullSections.length > 0 ? fullSections : fallbackParsed;
    const techSet = new Set();
    if (ghData.language)
        techSet.add(ghData.language);
    if (Array.isArray(ghData.topics)) {
        ghData.topics.forEach((t) => techSet.add(t));
    }
    const formattedTitle = String(ghData.name || repo)
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    const description = ghData.description || summary || `Open-source project by ${owner}.`;
    const finalSections = sections.length > 0
        ? sections
        : [{ id: 'overview', title: 'Overview', blocks: [{ type: 'paragraph', text: description }] }];
    return {
        success: true,
        project: {
            id: `proj-gh-${ghData.id || Date.now()}`,
            title: formattedTitle,
            slug: String(ghData.name || repo).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
            tagline: ghData.description || '',
            category: ghData.language ? `${ghData.language} Development` : 'Open Source',
            shortDescription: description,
            detailedDescription: readmeText.slice(0, 35000) || description,
            thumbnailUrl: '',
            images: [],
            screenshots: [],
            sections: finalSections,
            technologies: Array.from(techSet).slice(0, 10),
            githubUrl: ghData.html_url || `https://github.com/${owner}/${repo}`,
            demoUrl: normalizeUrl(ghData.homepage),
            features,
            readme: readmeText,
            status: 'Completed',
            featured: false,
            order: 1
        },
        readme: readmeText,
        raw: ghData
    };
}

async function fetchGitHubUserReposDirect(username) {
    const cleanUser = String(username || '')
        .trim()
        .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
        .replace(/^@/, '')
        .split(/[/?#]/)[0];
    if (!cleanUser) {
        return { success: false, error: 'Please enter a valid GitHub username.' };
    }
    const ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?sort=updated&per_page=40`);
    if (!ghRes.ok) {
        return {
            success: false,
            error: ghRes.status === 404
                ? `GitHub user "${cleanUser}" not found.`
                : `Could not fetch repositories (${ghRes.status}).`
        };
    }
    const repos = await ghRes.json();
    const formatted = (Array.isArray(repos) ? repos : []).map((r) => ({
        id: r.id,
        name: r.name,
        fullName: r.full_name,
        description: r.description || '',
        language: r.language || '',
        topics: Array.isArray(r.topics) ? r.topics : [],
        stars: r.stargazers_count || 0,
        forks: r.forks_count || 0,
        htmlUrl: r.html_url,
        homepage: normalizeUrl(r.homepage),
        defaultBranch: r.default_branch || 'main'
    }));
    return { success: true, repos: formatted };
}

async function parseJsonResponse(res) {
    const text = await res.text();
    if (!text) {
        return { data: {}, isJson: true };
    }
    try {
        return { data: JSON.parse(text), isJson: true };
    }
    catch {
        const snippet = text.trim().slice(0, 120);
        if (res.status === 404 || /the page could not be found/i.test(snippet)) {
            return {
                data: {
                    success: false,
                    error: 'The backend API endpoint is unavailable on this host (404). Make sure the Express server (server.js) is running.'
                },
                isJson: false
            };
        }
        return {
            data: {
                success: false,
                error: res.status === 413
                    ? 'The uploaded file is too large for the server.'
                    : `Server returned an unexpected response (HTTP ${res.status}).`
            },
            isJson: false
        };
    }
}

export const api = {
    // Authentication
    getAdminToken() {
        return sessionStorage.getItem(AUTH_TOKEN_KEY);
    },
    isAdminAuthenticated() {
        return Boolean(this.getAdminToken());
    },
    async login(password) {
        try {
            const res = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });
            const { data } = await parseJsonResponse(res);
            if (res.ok && data.success && data.token) {
                sessionStorage.setItem(AUTH_TOKEN_KEY, data.token);
                return { success: true, token: data.token };
            }
            return { success: false, error: data.error || 'Authentication failed' };
        }
        catch {
            return { success: false, error: 'Unable to reach the authentication server. Please try again.' };
        }
    },
    async verifyAuth() {
        const token = this.getAdminToken();
        if (!token)
            return false;
        try {
            const res = await fetch('/api/admin/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token })
            });
            const { data, isJson } = await parseJsonResponse(res);
            if (!res.ok || !isJson) {
                return false;
            }
            return Boolean(data.valid);
        }
        catch {
            return false;
        }
    },
    logout() {
        const token = this.getAdminToken();
        if (token) {
            fetch('/api/admin/logout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token })
            }).catch(() => { });
        }
        sessionStorage.removeItem(AUTH_TOKEN_KEY);
    },
    logoutAdmin() {
        this.logout();
    },
    // Strip auto-seeded default stat cards that were added in error
    stripDefaultSeededStats(data) {
        if (!data || typeof data !== 'object')
            return data;
        const isSeededTriplet = (arr) => {
            if (!Array.isArray(arr) || arr.length === 0)
                return false;
            const labels = arr.map((s) => (s?.label || '').trim().toLowerCase());
            return (labels.includes('shipped projects') &&
                labels.includes('cgpa') &&
                labels.includes('certifications'));
        };
        if (isSeededTriplet(data.stats)) {
            data.stats = [];
        }
        if (data.profile && isSeededTriplet(data.profile.stats)) {
            data.profile = { ...data.profile, stats: [] };
        }
        return data;
    },
    // Helper to check if data contains genuine parsed or customized portfolio information
    hasMeaningfulData(data) {
        if (!data || !data.profile)
            return false;
        if (data.profile.name && data.profile.name.trim() !== '')
            return true;
        if (data.profile.email && data.profile.email.trim() !== '')
            return true;
        if (data.profile.headline && data.profile.headline.trim() !== '')
            return true;
        if (Array.isArray(data.projects) && data.projects.length > 0)
            return true;
        if (Array.isArray(data.experience) && data.experience.length > 0)
            return true;
        if (Array.isArray(data.education) && data.education.length > 0)
            return true;
        if (Array.isArray(data.resumes) && data.resumes.length > 0)
            return true;
        return false;
    },
    // Synchronous read from local storage cache for instant rendering without flash of empty data
    getCachedPortfolio() {
        try {
            const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (parsed?.profile?.name === 'Alex Rivera' || parsed?.profile?.email === 'alex.rivera.cs@gmail.com') {
                    localStorage.removeItem(LOCAL_STORAGE_KEY);
                    return null;
                }
                if (this.hasMeaningfulData(parsed)) {
                    if (Array.isArray(parsed.certifications)) {
                        parsed.certifications = parsed.certifications.filter((c) => c?.id !== 'extracted-cert-1789651434627-5' && c?.name !== 'Introduction to Figma');
                    }
                    return this.stripDefaultSeededStats(parsed);
                }
            }
        }
        catch { }
        return null;
    },
    // Synchronizes skills array and skillCategories groups while preserving custom logoUrls
    normalizeSkills(data) {
        if (!data || typeof data !== 'object')
            return data;
        const cats = Array.isArray(data.skillCategories) ? [...data.skillCategories] : [];
        const skillsList = Array.isArray(data.skills) ? [...data.skills] : [];
        // Deduplicate skillsList by lowercase name while preferring entries with logoUrl
        const dedupMap = new Map();
        skillsList.forEach((sk) => {
            const name = (sk?.name || '').trim();
            if (!name)
                return;
            const lower = name.toLowerCase();
            const prev = dedupMap.get(lower);
            if (!prev) {
                dedupMap.set(lower, { ...sk, name });
            }
            else {
                dedupMap.set(lower, {
                    ...prev,
                    ...sk,
                    logoUrl: sk.logoUrl || prev.logoUrl,
                });
            }
        });
        const cleanCats = [];
        const allSkills = Array.from(dedupMap.values());
        const skillNamesSet = new Set(Array.from(dedupMap.keys()));
        cats.forEach((c, catIdx) => {
            const catTitle = (c?.category || 'General').trim();
            const rawItems = Array.isArray(c?.items) ? c.items : [];
            const cleanItems = [];
            rawItems.forEach((it, itIdx) => {
                const name = typeof it === 'string' ? it.trim() : (it?.name || it?.title || '').trim();
                const itemLogo = typeof it === 'object' ? it?.logoUrl : undefined;
                if (name && !cleanItems.includes(name)) {
                    cleanItems.push(name);
                    const lower = name.toLowerCase();
                    if (!skillNamesSet.has(lower)) {
                        skillNamesSet.add(lower);
                        allSkills.push({
                            id: `sk-${catIdx}-${itIdx}-${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
                            name,
                            category: catTitle,
                            proficiency: 'Proficient',
                            logoUrl: itemLogo || undefined,
                            order: allSkills.length + 1
                        });
                    }
                    else if (itemLogo) {
                        const idx = allSkills.findIndex((s) => (s?.name || '').toLowerCase().trim() === lower);
                        if (idx !== -1 && !allSkills[idx].logoUrl) {
                            allSkills[idx] = { ...allSkills[idx], logoUrl: itemLogo };
                        }
                    }
                }
            });
            if (cleanItems.length > 0) {
                cleanCats.push({
                    category: catTitle,
                    items: cleanItems
                });
            }
        });
        // Ensure all skills in allSkills are present in cleanCats
        allSkills.forEach((s) => {
            const sName = (s?.name || '').trim();
            if (!sName)
                return;
            const catName = (s?.category || 'Other Technologies').trim();
            let cat = cleanCats.find((c) => c.category.toLowerCase() === catName.toLowerCase());
            if (!cat) {
                cat = { category: catName, items: [] };
                cleanCats.push(cat);
            }
            const existingItem = cat.items.find((it) => (typeof it === 'string' ? it.trim() : it?.name || '').toLowerCase() === sName.toLowerCase());
            if (!existingItem) {
                cat.items.push(sName);
            }
        });
        data.skillCategories = cleanCats;
        data.skills = allSkills;
        return data;
    },
    // Ensures all top-level portfolio sections exist using fallback defaults
    hydrateMissingSections(data, fallback = INITIAL_PORTFOLIO_DATA) {
        const merged = {
            ...fallback,
            ...data,
            profile: {
                ...fallback.profile,
                ...(data.profile || {}),
                socialLinks: Array.isArray(data.profile?.socialLinks) && data.profile.socialLinks.length > 0
                    ? data.profile.socialLinks
                    : fallback.profile.socialLinks,
                socials: {
                    ...fallback.profile.socials,
                    ...(data.profile?.socials || {}),
                },
            },
            education: Array.isArray(data.education) ? data.education : fallback.education,
            experience: Array.isArray(data.experience) ? data.experience : fallback.experience,
            projects: Array.isArray(data.projects) ? data.projects : fallback.projects,
            certifications: Array.isArray(data.certifications) ? data.certifications : fallback.certifications,
            achievements: Array.isArray(data.achievements) ? data.achievements : fallback.achievements,
            hackathons: Array.isArray(data.hackathons) ? data.hackathons : fallback.hackathons,
            activities: Array.isArray(data.activities) ? data.activities : fallback.activities,
            resumes: Array.isArray(data.resumes) ? data.resumes : fallback.resumes,
            media: Array.isArray(data.media) ? data.media : fallback.media,
            skills: Array.isArray(data.skills) && data.skills.length > 0 ? data.skills : fallback.skills,
            skillCategories: Array.isArray(data.skillCategories) && data.skillCategories.length > 0
                ? data.skillCategories
                : fallback.skillCategories,
            settings: {
                ...fallback.settings,
                ...(data.settings || {}),
                sectionVisibility: {
                    ...fallback.settings.sectionVisibility,
                    ...(data.settings?.sectionVisibility || {}),
                },
                sectionOrder: Array.isArray(data.settings?.sectionOrder) && data.settings.sectionOrder.length > 0
                    ? data.settings.sectionOrder
                    : fallback.settings.sectionOrder,
            },
        };
        return this.stripDefaultSeededStats(this.normalizeSkills(merged));
    },
    // Losslessly merges two portfolio data payloads so sections and uploaded logos are never dropped
    mergePortfolios(serverData, cachedData) {
        const serverMeaningful = this.hasMeaningfulData(serverData);
        const cacheMeaningful = this.hasMeaningfulData(cachedData);
        const serverTime = serverData?.settings?.lastPublishedAt ? new Date(serverData.settings.lastPublishedAt).getTime() : 0;
        const cacheTime = cachedData?.settings?.lastPublishedAt ? new Date(cachedData.settings.lastPublishedAt).getTime() : 0;
        // Never pick a broken/partial payload missing `profile` as base over a meaningful one
        let pickCacheAsBase = false;
        if (cacheMeaningful && !serverMeaningful) {
            pickCacheAsBase = true;
        }
        else if (cacheMeaningful && serverMeaningful) {
            pickCacheAsBase = cacheTime > serverTime;
        }
        else {
            pickCacheAsBase = cacheTime > serverTime;
        }
        const rawBase = pickCacheAsBase ? { ...cachedData } : { ...serverData };
        const secondary = pickCacheAsBase ? serverData : cachedData;
        const base = this.hydrateMissingSections(rawBase, this.hasMeaningfulData(secondary) ? this.hydrateMissingSections(secondary, INITIAL_PORTFOLIO_DATA) : INITIAL_PORTFOLIO_DATA);
        // Union skill categories
        const baseCats = Array.isArray(base.skillCategories) ? [...base.skillCategories] : [];
        const secCats = Array.isArray(secondary?.skillCategories) ? [...secondary.skillCategories] : [];
        const mergedCats = [...baseCats];
        secCats.forEach((secCat) => {
            const catName = (secCat.category || '').trim();
            if (!catName)
                return;
            const targetCat = mergedCats.find((c) => c.category.toLowerCase() === catName.toLowerCase());
            const secItems = Array.isArray(secCat.items) ? secCat.items : [];
            if (!targetCat) {
                mergedCats.push({ ...secCat, items: [...secItems] });
            }
            else {
                const existingNames = new Set((targetCat.items || []).map((it) => (typeof it === 'string' ? it.trim() : it?.name || '').toLowerCase()));
                secItems.forEach((item) => {
                    const name = typeof item === 'string' ? item.trim() : (item?.name || '').trim();
                    if (name && !existingNames.has(name.toLowerCase())) {
                        targetCat.items.push(item);
                        existingNames.add(name.toLowerCase());
                    }
                });
            }
        });
        // Union skills list AND preserve custom logoUrl from secondary if base lacks one
        const baseSkills = Array.isArray(base.skills) ? [...base.skills] : [];
        const secSkills = Array.isArray(secondary?.skills) ? [...secondary.skills] : [];
        const mergedSkills = [...baseSkills];
        secSkills.forEach((s) => {
            const name = s.name?.trim();
            if (!name)
                return;
            const lower = name.toLowerCase();
            const existingIdx = mergedSkills.findIndex((b) => b.name?.toLowerCase().trim() === lower);
            if (existingIdx === -1) {
                mergedSkills.push(s);
            }
            else if (!mergedSkills[existingIdx].logoUrl && s.logoUrl) {
                mergedSkills[existingIdx] = { ...mergedSkills[existingIdx], logoUrl: s.logoUrl };
            }
        });
        // Preserve custom logoUrls on education & experience entries if base copy lost them
        if (Array.isArray(base.education) && Array.isArray(secondary?.education)) {
            base.education = base.education.map((edu) => {
                if (edu.logoUrl)
                    return edu;
                const match = secondary.education.find((se) => (edu.id && se.id === edu.id) ||
                    (edu.institution && se.institution && se.institution.toLowerCase().trim() === edu.institution.toLowerCase().trim()));
                return match?.logoUrl ? { ...edu, logoUrl: match.logoUrl } : edu;
            });
        }
        if (Array.isArray(base.experience) && Array.isArray(secondary?.experience)) {
            base.experience = base.experience.map((exp) => {
                if (exp.logoUrl)
                    return exp;
                const match = secondary.experience.find((se) => (exp.id && se.id === exp.id) ||
                    (exp.organization &&
                        se.organization &&
                        se.organization.toLowerCase().trim() === exp.organization.toLowerCase().trim() &&
                        (!exp.role || !se.role || se.role.toLowerCase().trim() === exp.role.toLowerCase().trim())));
                return match?.logoUrl ? { ...exp, logoUrl: match.logoUrl } : exp;
            });
        }
        base.skillCategories = mergedCats;
        base.skills = mergedSkills;
        return this.stripDefaultSeededStats(this.normalizeSkills(base));
    },
    // Portfolio Data backed by Firebase Firestore (cross-device source of truth)
    async getPortfolio() {
        // 1. Primary: Load live data from Firebase Firestore (works on every device and host)
        try {
            const firestoreData = await loadPortfolioFromFirestore();
            if (firestoreData && (this.hasMeaningfulData(firestoreData) || (firestoreData.projects && firestoreData.projects.length > 0))) {
                const hydrated = this.stripDefaultSeededStats(this.normalizeSkills(this.hydrateMissingSections(firestoreData, INITIAL_PORTFOLIO_DATA)));
                localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(hydrated));
                return hydrated;
            }
        }
        catch (err) {
            console.warn('Could not load portfolio from Firestore, falling back:', err);
        }
        // 2. Secondary: Backend Express API (when running server.js locally)
        let serverData = null;
        try {
            const res = await fetch('/api/portfolio');
            if (res.ok) {
                const { data: result, isJson } = await parseJsonResponse(res);
                if (isJson && result.success && result.data) {
                    serverData = result.data;
                }
            }
        }
        catch (err) {
            console.warn('Could not reach backend /api/portfolio, using client cache:', err);
        }
        const cachedData = this.getCachedPortfolio();
        if (serverData && cachedData) {
            const merged = this.mergePortfolios(serverData, cachedData);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
            return merged;
        }
        if (serverData && this.hasMeaningfulData(serverData)) {
            const hydrated = this.hydrateMissingSections(serverData, INITIAL_PORTFOLIO_DATA);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(hydrated));
            return hydrated;
        }
        if (cachedData && this.hasMeaningfulData(cachedData)) {
            return this.hydrateMissingSections(cachedData, INITIAL_PORTFOLIO_DATA);
        }
        if (serverData) {
            const hydrated = this.hydrateMissingSections(serverData, INITIAL_PORTFOLIO_DATA);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(hydrated));
            return hydrated;
        }
        return this.stripDefaultSeededStats(this.normalizeSkills(INITIAL_PORTFOLIO_DATA));
    },
    async saveAndPublishPortfolio(data) {
        const normalized = this.normalizeSkills(data);
        const publishedAt = new Date().toISOString();
        if (!normalized.settings) {
            normalized.settings = { ...INITIAL_PORTFOLIO_DATA.settings, lastPublishedAt: publishedAt };
        }
        else {
            normalized.settings.lastPublishedAt = publishedAt;
        }
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));

        // 1. Save to Firebase Firestore when signed in as admin (visible on all devices)
        let savedToFirebase = false;
        let firebaseError = null;
        if (auth?.currentUser) {
            try {
                await savePortfolioToFirestore(normalized);
                savedToFirebase = true;
            }
            catch (err) {
                firebaseError = err?.message || 'Failed to save to Firebase Firestore.';
            }
        }

        // 2. Also mirror to Express backend if reachable
        try {
            const res = await fetch('/api/portfolio', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(normalized)
            });
            const { data: result, isJson } = await parseJsonResponse(res);
            if (res.ok && isJson && result.success) {
                if (result.lastPublishedAt) {
                    normalized.settings.lastPublishedAt = result.lastPublishedAt;
                    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
                }
                if (savedToFirebase || !firebaseError) {
                    return { success: true, lastPublishedAt: result.lastPublishedAt || publishedAt, savedToFirebase };
                }
            }
        }
        catch {
            // Static host without server.js
        }

        if (savedToFirebase) {
            return { success: true, lastPublishedAt: publishedAt, savedToFirebase: true };
        }
        if (firebaseError) {
            return { success: false, error: firebaseError };
        }
        return { success: true, lastPublishedAt: publishedAt, localOnly: true };
    },
    async savePortfolio(data) {
        return this.saveAndPublishPortfolio(data);
    },
    // Resume Upload & Parsing (uses backend API when available, falls back to in-browser parsing on static hosts)
    async uploadAndParseResume(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = async () => {
                const fileBase64 = reader.result;
                const runBrowserFallback = async () => {
                    try {
                        const { parseResumeFileInBrowser } = await import('../utils/clientResumeParser');
                        return await parseResumeFileInBrowser(file, fileBase64);
                    }
                    catch (fallbackErr) {
                        return {
                            success: false,
                            error: fallbackErr?.message || 'Failed to parse resume in browser'
                        };
                    }
                };
                try {
                    const res = await fetch('/api/resume/upload-and-parse', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            fileName: file.name,
                            fileBase64,
                            mimeType: file.type
                        })
                    });
                    const { data, isJson } = await parseJsonResponse(res);
                    if (res.ok && isJson && data.success) {
                        resolve({
                            success: true,
                            extractedData: data.extractedData,
                            resumeVersion: data.resumeVersion
                        });
                        return;
                    }
                    // On static hosts (e.g. Vercel without Express server), /api returns 404 or non-JSON
                    if (res.status === 404 || !isJson) {
                        resolve(await runBrowserFallback());
                        return;
                    }
                    resolve({
                        success: false,
                        error: data.error || 'Failed to parse resume content'
                    });
                }
                catch {
                    resolve(await runBrowserFallback());
                }
            };
            reader.onerror = () => {
                resolve({
                    success: false,
                    error: 'Error reading selected resume file'
                });
            };
            reader.readAsDataURL(file);
        });
    },
    async parseResume(file) {
        const res = await this.uploadAndParseResume(file);
        if (res.success && res.extractedData) {
            const ext = res.extractedData;
            return {
                success: true,
                data: {
                    profile: ext.personal,
                    education: ext.education,
                    skills: ext.skills,
                    experience: ext.experience,
                    projects: ext.projects,
                    certifications: ext.certifications,
                    achievements: ext.achievements,
                    hackathons: ext.hackathons
                }
            };
        }
        return { success: false, error: res.error || 'Failed to parse resume document' };
    },
    // Media Library Upload
    async uploadMedia(file, category = 'other', label) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = async () => {
                try {
                    const dataBase64 = reader.result;
                    const isPdf = file.type.includes('pdf');
                    const res = await fetch('/api/media/upload', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            fileName: file.name,
                            fileType: isPdf ? 'pdf' : 'image',
                            dataBase64,
                            category,
                            label: label || file.name
                        })
                    });
                    const { data, isJson } = await parseJsonResponse(res);
                    if (res.ok && isJson && data.success) {
                        resolve({ success: true, media: data.media });
                    }
                    else {
                        // Fallback: create in-memory base64 media item
                        const mediaItem = {
                            id: `med-${Date.now()}`,
                            fileName: file.name,
                            fileType: isPdf ? 'pdf' : 'image',
                            fileSize: file.size,
                            url: dataBase64,
                            uploadedAt: new Date().toISOString(),
                            category: category || 'other',
                            label: label || file.name
                        };
                        resolve({ success: true, media: mediaItem });
                    }
                }
                catch {
                    const isPdf = file.type.includes('pdf');
                    const dataBase64 = reader.result;
                    const mediaItem = {
                        id: `med-${Date.now()}`,
                        fileName: file.name,
                        fileType: isPdf ? 'pdf' : 'image',
                        fileSize: file.size,
                        url: dataBase64,
                        uploadedAt: new Date().toISOString(),
                        category: category || 'other',
                        label: label || file.name
                    };
                    resolve({ success: true, media: mediaItem });
                }
            };
            reader.readAsDataURL(file);
        });
    },
    // Contact Form (persists to Firebase Firestore for cross-device visibility)
    async submitContactForm(name, email, message) {
        try {
            return await submitContactMessageToFirestore({ name, email, message });
        }
        catch {
            try {
                const res = await fetch('/api/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message })
                });
                const { data, isJson } = await parseJsonResponse(res);
                if (res.ok && isJson && data.success) {
                    return { success: true, message: data.message };
                }
                return { success: false, error: data.error || 'Failed to submit contact message' };
            }
            catch {
                return { success: false, error: 'Could not send your message right now. Please try emailing directly.' };
            }
        }
    },
    // GitHub Integrations (uses backend when available, falls back directly to GitHub REST API on static hosts)
    async fetchGitHubRepo(url) {
        try {
            const res = await fetch('/api/github/fetch-repo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });
            const { data, isJson } = await parseJsonResponse(res);
            if (res.ok && isJson && data.success && data.project) {
                return data;
            }
            if (res.status !== 404 && isJson && data.error) {
                return data;
            }
            return await fetchGitHubRepoDirect(url);
        }
        catch {
            try {
                return await fetchGitHubRepoDirect(url);
            }
            catch (directErr) {
                return { success: false, error: directErr?.message || 'Failed to fetch GitHub repository' };
            }
        }
    },
    async fetchGitHubUserRepos(username) {
        try {
            const res = await fetch('/api/github/user-repos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username })
            });
            const { data, isJson } = await parseJsonResponse(res);
            if (res.ok && isJson && data.success && Array.isArray(data.repos)) {
                return data;
            }
            if (res.status !== 404 && isJson && data.error) {
                return data;
            }
            return await fetchGitHubUserReposDirect(username);
        }
        catch {
            try {
                return await fetchGitHubUserReposDirect(username);
            }
            catch (directErr) {
                return { success: false, error: directErr?.message || 'Failed to fetch user repositories' };
            }
        }
    },
    // Dynamic GitHub Activity Dashboard Data (uses backend when available, falls back directly to public APIs on static hosts)
    async fetchGitHubActivity(username) {
        const cleanUser = String(username || '')
            .trim()
            .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
            .replace(/^@/, '')
            .replace(/\/$/, '')
            .split(/[/?#]/)[0];
        if (!cleanUser) {
            return { success: false, error: 'GitHub username is required' };
        }
        const cacheKey = `gh_activity_cache_${cleanUser.toLowerCase()}`;
        const fetchAchievementsFallback = async () => {
            try {
                const res = await fetch(`/api/github/achievements?username=${encodeURIComponent(cleanUser)}`, {
                    cache: 'no-store',
                });
                const { data, isJson } = await parseJsonResponse(res);
                if (res.ok && isJson && Array.isArray(data?.achievements)) {
                    return data.achievements;
                }
            }
            catch { }
            return null;
        };
        const fetchDirect = async (prefetchedAchievements = null) => {
            let fallbackCached = null;
            try {
                const rawCached = sessionStorage.getItem(cacheKey);
                if (rawCached) {
                    const parsed = JSON.parse(rawCached);
                    if (parsed?.payload?.success) {
                        fallbackCached = parsed.payload;
                    }
                }
            }
            catch { }

            const langColors = {
                Python: '#3572A5',
                TypeScript: '#3178c6',
                JavaScript: '#f1e05a',
                HTML: '#e34c26',
                CSS: '#563d7c',
                'C++': '#f34b7d',
                C: '#555555',
                Java: '#b07219',
                Go: '#00ADD8',
                Rust: '#dea584',
                PHP: '#4F5D95',
                Ruby: '#701516',
                Swift: '#F05138',
                Kotlin: '#A97BFF',
                Dart: '#00B4AB',
                Shell: '#89e051',
                'Jupyter Notebook': '#DA5B0B',
                Vue: '#41b883',
            };

            const ghHeaders = { Accept: 'application/vnd.github+json' };
            const achievementsPromise = Array.isArray(prefetchedAchievements) && prefetchedAchievements.length > 0
                ? Promise.resolve(prefetchedAchievements)
                : fetchAchievementsFallback();
            const [userRes, contribRes] = await Promise.all([
                fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, { headers: ghHeaders, cache: 'no-store' }).catch(() => null),
                fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(cleanUser)}?y=last`, { cache: 'no-store' }).catch(() => null),
            ]);

            if (userRes && userRes.status === 404) {
                return { success: false, error: `GitHub user "${cleanUser}" not found` };
            }

            // Paginate through owned public repos (up to 300) for accurate real-time star counts
            const reposData = [];
            let reposOk = false;
            for (let page = 1; page <= 3; page++) {
                const reposRes = await fetch(
                    `https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?per_page=100&type=owner&sort=pushed&page=${page}`,
                    { headers: ghHeaders, cache: 'no-store' }
                ).catch(() => null);
                if (!reposRes || !reposRes.ok)
                    break;
                reposOk = true;
                const batch = await reposRes.json();
                if (!Array.isArray(batch) || batch.length === 0)
                    break;
                reposData.push(...batch);
                if (batch.length < 100)
                    break;
            }

            const userData = userRes && userRes.ok ? await userRes.json() : null;
            const contribData = contribRes && contribRes.ok ? await contribRes.json() : null;

            if (!userData && !contribData) {
                return fallbackCached || { success: false, error: 'GitHub API rate limit exceeded. Please try again shortly.' };
            }

            let totalStars = 0;
            let totalForks = 0;
            const languageCounts = {};
            if (reposOk) {
                reposData.forEach((r) => {
                    totalStars += Number(r.stargazers_count) || 0;
                    totalForks += Number(r.forks_count) || 0;
                    if (r.language) {
                        languageCounts[r.language] = (languageCounts[r.language] || 0) + 1;
                    }
                });
            }
            else if (fallbackCached?.stats) {
                totalStars = fallbackCached.stats.totalStars || 0;
                totalForks = fallbackCached.stats.totalForks || 0;
            }

            const totalLangProjects = Object.values(languageCounts).reduce((a, b) => a + b, 0) || 1;
            const languages = reposOk
                ? Object.entries(languageCounts)
                    .map(([name, count]) => ({
                        name,
                        count,
                        percentage: Math.round((count / totalLangProjects) * 100),
                        color: langColors[name] || '#3B82F6',
                    }))
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 6)
                : (fallbackCached?.languages || []);

            const rawDays = Array.isArray(contribData?.contributions) ? contribData.contributions : [];
            const today = new Date();
            const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            start.setDate(start.getDate() - 364);
            const startStr = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
            const filteredDays = rawDays.filter((d) => d?.date && d.date >= startStr && d.date <= todayStr);
            const days = filteredDays.length > 0 ? filteredDays : (rawDays.length > 0 ? rawDays : (fallbackCached?.contributions?.days || []));
            const totalLastYear = days.reduce((acc, d) => acc + (Number(d.count) || 0), 0);

            const payload = {
                success: true,
                user: {
                    login: userData?.login || fallbackCached?.user?.login || cleanUser,
                    name: userData?.name || userData?.login || fallbackCached?.user?.name || cleanUser,
                    avatarUrl: userData?.avatar_url || fallbackCached?.user?.avatarUrl || `https://github.com/${cleanUser}.png`,
                    bio: userData?.bio || '',
                    location: userData?.location || '',
                    publicRepos: userData?.public_repos ?? (reposOk ? reposData.length : (fallbackCached?.user?.publicRepos || 0)),
                    followers: userData?.followers ?? (fallbackCached?.user?.followers || 0),
                    following: userData?.following ?? (fallbackCached?.user?.following || 0),
                    htmlUrl: userData?.html_url || `https://github.com/${cleanUser}`,
                },
                stats: {
                    totalRepos: userData?.public_repos ?? (reposOk ? reposData.length : (fallbackCached?.stats?.totalRepos || 0)),
                    totalStars,
                    totalForks,
                    totalCommitsLastYear: totalLastYear,
                    topLanguage: languages[0]?.name || '',
                },
                languages,
                contributions: {
                    totalLastYear,
                    days,
                },
                achievements: (() => {
                    return [];
                })(),
            };
            const resolvedAchievements = await achievementsPromise;
            payload.achievements = Array.isArray(resolvedAchievements) && resolvedAchievements.length > 0
                ? resolvedAchievements
                : (Array.isArray(fallbackCached?.achievements) ? fallbackCached.achievements : []);
            try {
                sessionStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), payload }));
            }
            catch { }
            return payload;
        };

        try {
            const res = await fetch('/api/github/activity', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                cache: 'no-store',
                body: JSON.stringify({ username: cleanUser })
            });
            const { data, isJson } = await parseJsonResponse(res);
            if (res.ok && isJson && data.success && !data.stale) {
                if (!Array.isArray(data.achievements) || data.achievements.length === 0) {
                    const fallbackAchievements = await fetchAchievementsFallback();
                    if (fallbackAchievements && fallbackAchievements.length > 0) {
                        data.achievements = fallbackAchievements;
                    }
                }
                try {
                    sessionStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), payload: data }));
                }
                catch { }
                return data;
            }
            if (res.status !== 404 && isJson && data.error && !/rate limit/i.test(data.error) && !data.stale) {
                return data;
            }
            return await fetchDirect(isJson && Array.isArray(data?.achievements) ? data.achievements : null);
        }
        catch {
            try {
                return await fetchDirect();
            }
            catch (err) {
                return { success: false, error: err?.message || 'Failed to load GitHub activity' };
            }
        }
    },
    // Password change & Portfolio reset
    async changePassword(password) {
        try {
            const res = await fetch('/api/admin/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });
            return res.ok;
        }
        catch {
            return false;
        }
    },
    async resetPortfolio() {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        await this.savePortfolio(INITIAL_PORTFOLIO_DATA);
        return INITIAL_PORTFOLIO_DATA;
    }
};
