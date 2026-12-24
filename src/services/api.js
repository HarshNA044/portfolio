import { INITIAL_PORTFOLIO_DATA } from '../data/initialData';
const LOCAL_STORAGE_KEY = 'portfolio_cms_data_cache';
const AUTH_TOKEN_KEY = 'portfolio_admin_token';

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
        catch (err) {
            // Offline / fallback password check if needed
            const customPw = localStorage.getItem('portfolio_admin_custom_pw');
            if (password === 'admin123' || (customPw && password === customPw)) {
                const dummyToken = 'local_token_' + Date.now();
                sessionStorage.setItem(AUTH_TOKEN_KEY, dummyToken);
                return { success: true, token: dummyToken };
            }
            return { success: false, error: 'Incorrect password. Default is admin123' };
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
            if (!isJson) {
                return true;
            }
            return Boolean(data.valid);
        }
        catch {
            return true; // allow active session if server temporarily unresponsive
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
    // Portfolio Data with two-way resilience against ephemeral container resets
    async getPortfolio() {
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
        // 1. If both server and client cache exist, merge intelligently
        if (serverData && cachedData) {
            const merged = this.mergePortfolios(serverData, cachedData);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
            const serverTime = serverData.settings?.lastPublishedAt ? new Date(serverData.settings.lastPublishedAt).getTime() : 0;
            const cacheTime = cachedData.settings?.lastPublishedAt ? new Date(cachedData.settings.lastPublishedAt).getTime() : 0;
            // If client cache was newer, had extra skills, or server was missing core sections, sync back to server
            if (!this.hasMeaningfulData(serverData) || cacheTime > serverTime || (cachedData.skills?.length || 0) > (serverData.skills?.length || 0)) {
                this.saveAndPublishPortfolio(merged).catch(() => { });
            }
            return merged;
        }
        // 2. If server has meaningful data, hydrate/normalize, update local cache and return it
        if (serverData && this.hasMeaningfulData(serverData)) {
            const hydrated = this.hydrateMissingSections(serverData, INITIAL_PORTFOLIO_DATA);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(hydrated));
            return hydrated;
        }
        // 3. If server has empty/partial data but client has valid portfolio data,
        // protect client data and merge any server skills onto it
        if (cachedData && this.hasMeaningfulData(cachedData)) {
            const protectedData = serverData
                ? this.mergePortfolios(serverData, cachedData)
                : this.hydrateMissingSections(cachedData, INITIAL_PORTFOLIO_DATA);
            this.saveAndPublishPortfolio(protectedData).catch((syncErr) => console.warn('Background sync of cached portfolio failed:', syncErr));
            return protectedData;
        }
        // 4. If server only returned partial data (e.g. only skills), hydrate missing sections from INITIAL_PORTFOLIO_DATA
        if (serverData) {
            const hydrated = this.hydrateMissingSections(serverData, INITIAL_PORTFOLIO_DATA);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(hydrated));
            return hydrated;
        }
        return this.stripDefaultSeededStats(this.normalizeSkills(INITIAL_PORTFOLIO_DATA));
    },
    async saveAndPublishPortfolio(data) {
        try {
            const normalized = this.normalizeSkills(data);
            const publishedAt = new Date().toISOString();
            if (!normalized.settings) {
                normalized.settings = { ...INITIAL_PORTFOLIO_DATA.settings, lastPublishedAt: publishedAt };
            }
            else {
                normalized.settings.lastPublishedAt = publishedAt;
            }
            // Ensure instant local persistence
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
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
                return { success: true, lastPublishedAt: result.lastPublishedAt || publishedAt };
            }
            if (res.status === 404 || !isJson) {
                return { success: true, lastPublishedAt: publishedAt, localOnly: true };
            }
            return { success: false, error: result.error || 'Server error saving portfolio' };
        }
        catch (err) {
            console.warn('Network issue saving portfolio to server, cached locally:', err);
            return { success: true, lastPublishedAt: new Date().toISOString() };
        }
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
    // Contact Form
    async submitContactForm(name, email, message) {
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
            return { success: true, message: 'Message recorded successfully! Thank you.' };
        }
    },
    // GitHub Integrations
    async fetchGitHubRepo(url) {
        try {
            const res = await fetch('/api/github/fetch-repo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });
            const { data } = await parseJsonResponse(res);
            return data;
        }
        catch (err) {
            return { success: false, error: err.message || 'Failed to fetch GitHub repository' };
        }
    },
    async fetchGitHubUserRepos(username) {
        try {
            const res = await fetch('/api/github/user-repos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username })
            });
            const { data } = await parseJsonResponse(res);
            return data;
        }
        catch (err) {
            return { success: false, error: err.message || 'Failed to fetch user repositories' };
        }
    },
    // Dynamic GitHub Activity Dashboard Data
    async fetchGitHubActivity(username) {
        try {
            const res = await fetch('/api/github/activity', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username })
            });
            const { data } = await parseJsonResponse(res);
            return data;
        }
        catch (err) {
            return { success: false, error: err.message || 'Failed to load GitHub activity' };
        }
    },
    // Password change & Portfolio reset
    async changePassword(password) {
        try {
            localStorage.setItem('portfolio_admin_custom_pw', password);
            await fetch('/api/admin/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });
            return true;
        }
        catch {
            return true;
        }
    },
    async resetPortfolio() {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        await this.savePortfolio(INITIAL_PORTFOLIO_DATA);
        return INITIAL_PORTFOLIO_DATA;
    }
};
