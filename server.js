import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import * as pdfParseModule from 'pdf-parse';
import mammoth from 'mammoth';
import { INITIAL_PORTFOLIO_DATA } from './src/data/initialData.js';
import { parseResumeTextClient } from './src/utils/resumeTextParser.js';
// Support both ESM and CJS imports for pdf-parse
const pdfParse = pdfParseModule?.default || pdfParseModule;
dotenv.config();
const PORT = 3000;
// Data directory for modular collections
const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}
// Media storage directory
const MEDIA_DIR = path.join(DATA_DIR, 'media');
if (!fs.existsSync(MEDIA_DIR)) {
    fs.mkdirSync(MEDIA_DIR, { recursive: true });
}
const PORTFOLIO_FILE = path.join(DATA_DIR, 'portfolio.json');
// Lazy Gemini client initialization
let geminiClient = null;
function getGemini() {
    const key = process.env.GEMINI_API_KEY;
    if (!key)
        return null;
    if (!geminiClient) {
        geminiClient = new GoogleGenAI({ apiKey: key });
    }
    return geminiClient;
}
// Admin Security Password (configured exclusively via environment variable; never hardcoded)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const activeSessions = new Set();
const MEDIA_DIR_RESOLVED = path.resolve(MEDIA_DIR);
function sanitizeFileExtension(rawName, fallback = '.bin') {
    const ext = path.extname(String(rawName || '')).toLowerCase();
    return /^\.[a-z0-9]{1,10}$/.test(ext) ? ext : fallback;
}
function resolveSafeMediaPath(fileName) {
    const resolved = path.resolve(MEDIA_DIR_RESOLVED, path.basename(String(fileName || '')));
    if (!resolved.startsWith(MEDIA_DIR_RESOLVED + path.sep)) {
        return null;
    }
    return resolved;
}
function verifyAdminPassword(input) {
    if (!ADMIN_PASSWORD || typeof input !== 'string' || !input) {
        return false;
    }
    const a = crypto.createHash('sha256').update(input).digest();
    const b = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
    return crypto.timingSafeEqual(a, b);
}
const PORTFOLIO_BACKUP_FILE = path.join(DATA_DIR, 'portfolio.backup.json');
// Normalizes and synchronizes skills array and skillCategories groups while preserving custom logoUrls
function normalizePortfolioSkills(data) {
    if (!data || typeof data !== 'object')
        return data;
    const cats = Array.isArray(data.skillCategories) ? data.skillCategories : [];
    const skillsList = Array.isArray(data.skills) ? data.skills : [];
    // Deduplicate skillsList while preserving logoUrl if any entry has one
    const dedupMap = new Map();
    skillsList.forEach(s => {
        const name = (s?.name || '').trim();
        if (!name)
            return;
        const lower = name.toLowerCase();
        const prev = dedupMap.get(lower);
        if (!prev) {
            dedupMap.set(lower, { ...s, name });
        }
        else {
            dedupMap.set(lower, {
                ...prev,
                ...s,
                logoUrl: s.logoUrl || prev.logoUrl,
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
            const name = typeof it === 'string' ? it.trim() : ((it?.name || it?.title || '').trim());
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
                    const idx = allSkills.findIndex(s => (s?.name || '').toLowerCase().trim() === lower);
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
    // Ensure every skill in allSkills is present in cleanCats
    allSkills.forEach(s => {
        const sName = (s?.name || '').trim();
        if (!sName)
            return;
        const catName = (s?.category || 'Other Technologies').trim();
        let cat = cleanCats.find(c => c.category.toLowerCase() === catName.toLowerCase());
        if (!cat) {
            cat = { category: catName, items: [] };
            cleanCats.push(cat);
        }
        if (!cat.items.some(it => it.toLowerCase() === sName.toLowerCase())) {
            cat.items.push(sName);
        }
    });
    data.skillCategories = cleanCats;
    data.skills = allSkills;
    return data;
}
function hydratePortfolioDefaults(parsed) {
    const base = JSON.parse(JSON.stringify(INITIAL_PORTFOLIO_DATA));
    if (!parsed || typeof parsed !== 'object')
        return normalizePortfolioSkills(base);
    const hydrated = {
        ...base,
        ...parsed,
        profile: {
            ...base.profile,
            ...(parsed.profile || {}),
            socialLinks: Array.isArray(parsed.profile?.socialLinks) && parsed.profile.socialLinks.length > 0
                ? parsed.profile.socialLinks
                : base.profile.socialLinks,
            socials: {
                ...base.profile.socials,
                ...(parsed.profile?.socials || {}),
            },
        },
        education: Array.isArray(parsed.education) ? parsed.education : base.education,
        experience: Array.isArray(parsed.experience) ? parsed.experience : base.experience,
        projects: Array.isArray(parsed.projects) ? parsed.projects : base.projects,
        certifications: Array.isArray(parsed.certifications) ? parsed.certifications : base.certifications,
        achievements: Array.isArray(parsed.achievements) ? parsed.achievements : base.achievements,
        hackathons: Array.isArray(parsed.hackathons) ? parsed.hackathons : base.hackathons,
        activities: Array.isArray(parsed.activities) ? parsed.activities : base.activities,
        resumes: Array.isArray(parsed.resumes) ? parsed.resumes : base.resumes,
        media: Array.isArray(parsed.media) ? parsed.media : base.media,
        skills: Array.isArray(parsed.skills) && parsed.skills.length > 0 ? parsed.skills : base.skills,
        skillCategories: Array.isArray(parsed.skillCategories) && parsed.skillCategories.length > 0
            ? parsed.skillCategories
            : base.skillCategories,
        settings: {
            ...base.settings,
            ...(parsed.settings || {}),
            sectionVisibility: {
                ...base.settings.sectionVisibility,
                ...(parsed.settings?.sectionVisibility || {}),
            },
            sectionOrder: Array.isArray(parsed.settings?.sectionOrder) && parsed.settings.sectionOrder.length > 0
                ? parsed.settings.sectionOrder
                : base.settings.sectionOrder,
        },
    };
    return normalizePortfolioSkills(hydrated);
}
// Read or seed portfolio data with backup resilience
function getPortfolioData() {
    try {
        if (fs.existsSync(PORTFOLIO_FILE)) {
            const raw = fs.readFileSync(PORTFOLIO_FILE, 'utf-8');
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                const needsRepair = !parsed.profile || !parsed.profile.name || !Array.isArray(parsed.projects);
                const hydrated = hydratePortfolioDefaults(parsed);
                if (needsRepair) {
                    savePortfolioData(hydrated);
                }
                return hydrated;
            }
        }
    }
    catch (err) {
        console.error('Error reading portfolio.json, attempting backup recovery:', err);
    }
    // Backup recovery if main file is missing or corrupted
    try {
        if (fs.existsSync(PORTFOLIO_BACKUP_FILE)) {
            const rawBackup = fs.readFileSync(PORTFOLIO_BACKUP_FILE, 'utf-8');
            const parsedBackup = JSON.parse(rawBackup);
            if (parsedBackup && typeof parsedBackup === 'object') {
                const hydrated = hydratePortfolioDefaults(parsedBackup);
                savePortfolioData(hydrated);
                return hydrated;
            }
        }
    }
    catch (backupErr) {
        console.error('Error reading portfolio.backup.json:', backupErr);
    }
    const seeded = hydratePortfolioDefaults(INITIAL_PORTFOLIO_DATA);
    savePortfolioData(seeded);
    return seeded;
}
function savePortfolioData(data) {
    try {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        const normalized = normalizePortfolioSkills(data);
        const jsonStr = JSON.stringify(normalized, null, 2);
        fs.writeFileSync(PORTFOLIO_FILE, jsonStr, 'utf-8');
        // Also maintain a backup copy to prevent data disappearance
        try {
            fs.writeFileSync(PORTFOLIO_BACKUP_FILE, jsonStr, 'utf-8');
        }
        catch { }
        return true;
    }
    catch (err) {
        console.error('Error writing portfolio.json:', err);
        return false;
    }
}
const app = express();
// Increase JSON limit to 50MB for PDF and image transfers
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
// Serve uploaded media files directly (return 404 instead of SPA index.html when missing)
app.use('/media-files', express.static(MEDIA_DIR), (req, res) => {
    res.status(404).type('text/plain').send('File not found.');
});
app.use(express.static(path.join(process.cwd(), 'public')));
// -------------------------------------------------------------
// Public & Authentication Endpoints
// -------------------------------------------------------------
// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Admin Login
app.post('/api/admin/login', (req, res) => {
    const { password } = req.body || {};
    if (!ADMIN_PASSWORD) {
        return res.status(403).json({ success: false, error: 'Password login is disabled. Sign in with Google or set ADMIN_PASSWORD on the server.' });
    }
    if (!password) {
        return res.status(400).json({ success: false, error: 'Password is required' });
    }
    if (verifyAdminPassword(password)) {
        const token = crypto.randomBytes(32).toString('hex');
        activeSessions.add(token);
        return res.json({ success: true, token });
    }
    return res.status(401).json({ success: false, error: 'Invalid admin credentials' });
});
// Verify Token
app.post('/api/admin/verify', (req, res) => {
    const { token } = req.body;
    if (token && activeSessions.has(token)) {
        return res.json({ valid: true });
    }
    return res.json({ valid: false });
});
// Admin Logout
app.post('/api/admin/logout', (req, res) => {
    const { token } = req.body;
    if (token)
        activeSessions.delete(token);
    res.json({ success: true });
});
// Get Public Portfolio Data
app.get('/api/portfolio', (req, res) => {
    const data = getPortfolioData();
    if (data) {
        res.json({ success: true, data });
    }
    else {
        res.json({ success: false, data: null });
    }
});
// Save & Publish Portfolio Data
app.post('/api/portfolio', (req, res) => {
    const incoming = req.body;
    if (!incoming || typeof incoming !== 'object') {
        return res.status(400).json({ success: false, error: 'Invalid data payload' });
    }
    const current = getPortfolioData();
    const data = { ...incoming };
    // Guard: never allow partial payloads missing profile or core sections to wipe existing portfolio data
    if (!data.profile || !data.profile.name) {
        data.profile = {
            ...(current.profile || INITIAL_PORTFOLIO_DATA.profile),
            ...(data.profile || {}),
        };
    }
    const sectionKeys = ['education', 'experience', 'projects', 'certifications', 'achievements', 'hackathons', 'activities', 'resumes', 'media'];
    for (const key of sectionKeys) {
        if (data[key] === undefined && current[key] !== undefined) {
            data[key] = current[key];
        }
    }
    // Guard: if incoming data has completely empty skills and skillCategories,
    // do NOT wipe existing skills! Restore from current storage.
    const hasIncomingSkills = (Array.isArray(data.skills) && data.skills.length > 0) ||
        (Array.isArray(data.skillCategories) && data.skillCategories.length > 0);
    if (!hasIncomingSkills) {
        if (current && ((current.skills?.length || 0) > 0 || (current.skillCategories?.length || 0) > 0)) {
            data.skills = current.skills;
            data.skillCategories = current.skillCategories;
        }
    }
    data.settings = {
        ...(current.settings || INITIAL_PORTFOLIO_DATA.settings),
        ...(data.settings || {}),
        lastPublishedAt: new Date().toISOString(),
    };
    const saved = savePortfolioData(data);
    if (saved) {
        res.json({ success: true, lastPublishedAt: data.settings.lastPublishedAt });
    }
    else {
        res.status(500).json({ success: false, error: 'Failed to write to file system' });
    }
});
// Contact Form Submission
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
        return res.status(400).json({ success: false, error: 'Name, email, and message are required.' });
    }
    // In production this could dispatch to an email webhook or store in inbox collection
    const inquiry = {
        id: `inq-${Date.now()}`,
        name,
        email,
        message,
        receivedAt: new Date().toISOString()
    };
    const inboxFile = path.join(DATA_DIR, 'inbox.json');
    let messages = [];
    try {
        if (fs.existsSync(inboxFile)) {
            messages = JSON.parse(fs.readFileSync(inboxFile, 'utf-8'));
        }
    }
    catch (err) { }
    messages.unshift(inquiry);
    fs.writeFileSync(inboxFile, JSON.stringify(messages, null, 2));
    res.json({ success: true, message: 'Your message has been received! Thank you for reaching out.' });
});
// -------------------------------------------------------------
// Media Upload & Library Endpoints
// -------------------------------------------------------------
app.post('/api/media/upload', (req, res) => {
    const { fileName, fileType, dataBase64, category = 'other', label } = req.body || {};
    if (!fileName || !dataBase64) {
        return res.status(400).json({ success: false, error: 'Missing file data' });
    }
    try {
        const matches = dataBase64.match(/^data:([^;]+);base64,(.+)$/);
        const buffer = matches ? Buffer.from(matches[2], 'base64') : Buffer.from(dataBase64, 'base64');
        // Create sanitized unique filename confined to MEDIA_DIR
        const ext = sanitizeFileExtension(fileName, fileType === 'pdf' ? '.pdf' : '.png');
        const safeBaseName = path.basename(fileName, path.extname(fileName)).replace(/[^a-zA-Z0-9_-]/g, '_');
        const uniqueFileName = `${Date.now()}_${safeBaseName}${ext}`;
        const filePath = resolveSafeMediaPath(uniqueFileName);
        if (!filePath) {
            return res.status(400).json({ success: false, error: 'Invalid file name' });
        }
        fs.writeFileSync(filePath, buffer);
        const mediaUrl = `/media-files/${uniqueFileName}`;
        const isImage = fileType !== 'pdf' && !fileName.toLowerCase().endsWith('.pdf');
        const effectiveUrl = (isImage && dataBase64.startsWith('data:') && dataBase64.length < 600000) ? dataBase64 : mediaUrl;
        const mediaItem = {
            id: `med-${Date.now()}`,
            fileName,
            fileType: fileType === 'pdf' ? 'pdf' : 'image',
            fileSize: buffer.length,
            url: effectiveUrl,
            uploadedAt: new Date().toISOString(),
            category,
            label: label || fileName
        };
        res.json({ success: true, media: mediaItem });
    }
    catch (err) {
        console.error('Media upload error:', err);
        res.status(500).json({ success: false, error: err.message || 'Failed to save media file' });
    }
});
// Download Active Resume
app.get('/api/resume/download-active', (req, res) => {
    const isInline = req.query.inline === '1' || req.query.inline === 'true';
    const sendResume = (filePath, fileName) => {
        const cleaned = String(fileName || 'Resume.pdf').replace(/["\r\n]/g, '').trim() || 'Resume.pdf';
        const safeName = cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'no-store');
        if (isInline) {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
            return res.sendFile(filePath);
        }
        res.setHeader('Content-Type', 'application/pdf');
        return res.download(filePath, safeName);
    };
    const data = getPortfolioData();
    const activeResume = data?.resumes?.find((r) => r.isActive);
    if (activeResume?.fileUrl && activeResume.fileUrl.startsWith('/media-files/')) {
        const filePath = resolveSafeMediaPath(activeResume.fileUrl);
        if (filePath && fs.existsSync(filePath)) {
            return sendResume(filePath, activeResume.fileName || 'Resume.pdf');
        }
    }
    // Fallback: Check the most recently modified .pdf in media directory
    const pdfFiles = fs.readdirSync(MEDIA_DIR)
        .filter((f) => f.toLowerCase().endsWith('.pdf'))
        .map((f) => ({
            name: f,
            fullPath: path.join(MEDIA_DIR, f),
            mtime: fs.statSync(path.join(MEDIA_DIR, f)).mtimeMs,
        }))
        .sort((a, b) => b.mtime - a.mtime);
    if (pdfFiles.length > 0) {
        return sendResume(pdfFiles[0].fullPath, activeResume?.fileName || pdfFiles[0].name);
    }
    res.status(404).send('No active resume PDF found.');
});
// Helper to extract clean plain text features and summary from markdown README
function parseReadmeContent(rawMarkdown) {
    if (!rawMarkdown)
        return { summary: '', features: [] };
    const lines = rawMarkdown.split('\n');
    const features = [];
    for (const line of lines) {
        const trimmed = line.trim();
        if ((trimmed.startsWith('- ') || trimmed.startsWith('* ')) && trimmed.length > 5 && trimmed.length < 150) {
            const cleanBullet = trimmed.replace(/^[-*]\s+(\*\*)?/, '').replace(/(\*\*)?:?\s*$/, '').trim();
            if (cleanBullet && !cleanBullet.startsWith('[') && !cleanBullet.includes('http')) {
                features.push(cleanBullet);
                if (features.length >= 6)
                    break;
            }
        }
    }
    let summary = '';
    const paragraphs = rawMarkdown
        .split(/\n\s*\n/)
        .map(p => p.trim())
        .filter(p => p && !p.startsWith('#') && !p.startsWith('![') && !p.startsWith('[![') && p.length > 20);
    if (paragraphs.length > 0) {
        summary = paragraphs[0]
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/[*_`]/g, '')
            .replace(/<[^>]*>/g, '')
            .trim();
    }
    return { summary, features };
}
// -------------------------------------------------------------
// GitHub Integration Endpoints
// -------------------------------------------------------------
// Fetch single repo details and README
app.post('/api/github/fetch-repo', async (req, res) => {
    const { url } = req.body || {};
    if (!url) {
        return res.status(400).json({ success: false, error: 'GitHub repository URL is required' });
    }
    try {
        const cleaned = String(url)
            .trim()
            .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
            .replace(/^github\.com\//i, '')
            .split(/[?#]/)[0]
            .replace(/\/+$/, '');
        const parts = cleaned.split('/').filter(Boolean);
        if (parts.length < 2) {
            return res.status(400).json({ success: false, error: 'Invalid GitHub repository URL format. Use https://github.com/owner/repo or owner/repo.' });
        }
        const owner = parts[0];
        const repo = parts[1].replace(/\.git$/i, '');
        // Fetch repo metadata
        const ghRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
            headers: { 'User-Agent': 'Portfolio-App' }
        });
        if (!ghRes.ok) {
            return res.status(ghRes.status).json({
                success: false,
                error: ghRes.status === 404
                    ? `Repository "${owner}/${repo}" was not found or is private.`
                    : `GitHub API error (${ghRes.status}): ${ghRes.statusText || 'Rate limit exceeded'}`
            });
        }
        const ghData = await ghRes.json();
        // Fetch README content via GitHub API first, then raw branch fallback
        let readmeText = '';
        try {
            const readmeRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`, {
                headers: {
                    'User-Agent': 'Portfolio-App',
                    Accept: 'application/vnd.github.raw+json'
                }
            });
            if (readmeRes.ok) {
                readmeText = await readmeRes.text();
            }
        }
        catch { }
        if (!readmeText) {
            const branches = [ghData.default_branch || 'main', 'main', 'master'];
            for (const b of branches) {
                try {
                    const rawRes = await fetch(`https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${b}/README.md`, {
                        headers: { 'User-Agent': 'Portfolio-App' }
                    });
                    if (rawRes.ok) {
                        readmeText = await rawRes.text();
                        break;
                    }
                }
                catch { }
            }
        }
        const { summary, features } = parseReadmeContent(readmeText);
        // Format technologies
        const techSet = new Set();
        if (ghData.language)
            techSet.add(ghData.language);
        if (Array.isArray(ghData.topics)) {
            ghData.topics.forEach((t) => techSet.add(t));
        }
        const formattedTitle = String(ghData.name || repo)
            .replace(/[-_]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());
        const shortDesc = ghData.description || summary || 'Open-source software application built on GitHub.';
        const rawHomepage = String(ghData.homepage || '').trim();
        const normalizedDemo = rawHomepage && !/^https?:\/\//i.test(rawHomepage) && rawHomepage.includes('.')
            ? `https://${rawHomepage}`
            : rawHomepage;
        const sections = [
            {
                id: 'overview',
                title: 'Overview',
                blocks: [{ type: 'paragraph', text: summary || shortDesc }]
            },
            ...(features.length > 0 ? [{
                id: 'key-features',
                title: 'Key Features',
                blocks: [{ type: 'list', items: features }]
            }] : [])
        ];
        const projectItem = {
            id: `proj-gh-${ghData.id || Date.now()}`,
            slug: String(ghData.name || repo).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
            title: formattedTitle,
            tagline: ghData.description || '',
            category: ghData.language ? `${ghData.language} Development` : 'Software Engineering',
            shortDescription: shortDesc,
            detailedDescription: readmeText.slice(0, 35000) || shortDesc,
            thumbnailUrl: '',
            images: [],
            screenshots: [],
            sections,
            technologies: Array.from(techSet).slice(0, 10),
            githubUrl: ghData.html_url || `https://github.com/${owner}/${repo}`,
            demoUrl: normalizedDemo,
            features,
            status: 'Completed',
            featured: false,
            order: 1
        };
        res.json({
            success: true,
            project: projectItem,
            readme: readmeText,
            raw: ghData
        });
    }
    catch (err) {
        console.error('Error fetching GitHub repository:', err);
        res.status(500).json({ success: false, error: err.message || 'Failed to fetch repository from GitHub' });
    }
});
// Fetch user public repositories for multi-select
app.post('/api/github/user-repos', async (req, res) => {
    const { username } = req.body || {};
    if (!username) {
        return res.status(400).json({ success: false, error: 'GitHub username is required' });
    }
    try {
        const cleanUser = String(username)
            .trim()
            .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
            .replace(/^@/, '')
            .replace(/\/$/, '')
            .split(/[/?#]/)[0];
        const ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?sort=updated&per_page=40`, {
            headers: { 'User-Agent': 'Portfolio-App' }
        });
        if (!ghRes.ok) {
            return res.status(ghRes.status).json({
                success: false,
                error: `Could not fetch GitHub repositories for user "${cleanUser}"`
            });
        }
        const repos = await ghRes.json();
        const formatted = (Array.isArray(repos) ? repos : []).map(r => {
            const hp = String(r.homepage || '').trim();
            return {
                id: r.id,
                name: r.name,
                fullName: r.full_name,
                description: r.description || '',
                language: r.language || '',
                topics: r.topics || [],
                stars: r.stargazers_count || 0,
                forks: r.forks_count || 0,
                htmlUrl: r.html_url,
                homepage: hp && !/^https?:\/\//i.test(hp) && hp.includes('.') ? `https://${hp}` : hp,
                defaultBranch: r.default_branch || 'main'
            };
        });
        res.json({ success: true, repos: formatted });
    }
    catch (err) {
        console.error('Error fetching user repositories:', err);
        res.status(500).json({ success: false, error: err.message || 'Failed to list user repositories' });
    }
});
// Cache for GitHub Activity Dashboard (5 minutes cache)
const ghActivityCache = new Map();
const LANGUAGE_COLORS = {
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
    Vue: '#41b883'
};
// Dynamic GitHub Activity Dashboard API
app.post('/api/github/activity', async (req, res) => {
    const { username } = req.body;
    if (!username) {
        return res.status(400).json({ success: false, error: 'GitHub username is required' });
    }
    const cleanUser = String(username)
        .trim()
        .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
        .replace(/^@/, '')
        .replace(/\/$/, '')
        .split(/[/?#]/)[0];
    if (!cleanUser || cleanUser.toLowerCase() === 'https' || cleanUser.toLowerCase() === 'http') {
        return res.status(400).json({ success: false, error: 'Invalid GitHub username' });
    }
    const cacheKey = cleanUser.toLowerCase();
    const cached = ghActivityCache.get(cacheKey);
    // Short 15-second dedupe window so refreshes stay real-time while avoiding burst double-fetches
    if (cached && Date.now() - cached.timestamp < 15 * 1000) {
        return res.json({ success: true, ...cached.data, cached: true });
    }
    try {
        const headers = {
            'User-Agent': 'Portfolio-App',
            'Accept': 'application/vnd.github+json',
        };
        if (process.env.GITHUB_TOKEN) {
            headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
        }
        // Helper: fetch trailing 12 months (?y=last) from public contributions API
        const fetchLast12MonthsContribs = async () => {
            const contribRes = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(cleanUser)}?y=last`, { cache: 'no-store' });
            if (!contribRes.ok)
                return null;
            const contribData = await contribRes.json();
            const rawDays = Array.isArray(contribData.contributions) ? contribData.contributions : [];
            const today = new Date();
            const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            start.setDate(start.getDate() - 364);
            const startStr = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
            const filtered = rawDays.filter((d) => d?.date && d.date >= startStr && d.date <= todayStr);
            const totalLastYear = filtered.reduce((acc, d) => acc + (Number(d.count) || 0), 0);
            return {
                totalLastYear,
                days: filtered.length > 0 ? filtered : rawDays,
            };
        };
        // Helper: validate that an image URL is strictly HTTPS from GitHub assets CDN
        const isAllowedGitHubAssetUrl = (rawUrl) => {
            try {
                const parsed = new URL(rawUrl);
                if (parsed.protocol !== 'https:')
                    return false;
                const host = parsed.hostname.toLowerCase();
                return host === 'github.githubassets.com' || host.endsWith('.githubusercontent.com');
            }
            catch {
                return false;
            }
        };
        const decodeBasicEntities = (str) => String(str || '')
            .replace(/&amp;/g, '&')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .trim();
        // Helper: fetch earned GitHub achievement badges from the public achievements tab HTML
        const fetchGitHubAchievements = async () => {
            try {
                const achRes = await fetch(`https://github.com/${encodeURIComponent(cleanUser)}?tab=achievements`, {
                    headers: {
                        'User-Agent': 'Portfolio-App',
                        'Accept': 'text/html',
                    },
                    cache: 'no-store',
                });
                if (!achRes.ok)
                    return [];
                const html = await achRes.text();
                const badges = [];
                const seen = new Set();
                const addBadge = ({ name, slug, imageUrl, tier }) => {
                    const cleanName = decodeBasicEntities(name).replace(/^Achievement:\s*/i, '').trim();
                    const cleanImage = decodeBasicEntities(imageUrl);
                    if (!cleanName || !cleanImage || !isAllowedGitHubAssetUrl(cleanImage))
                        return;
                    const cleanSlug = String(slug || cleanName)
                        .toLowerCase()
                        .replace(/[^a-z0-9-]+/g, '-')
                        .replace(/^-+|-+$/g, '');
                    if (!cleanSlug || seen.has(cleanSlug))
                        return;
                    seen.add(cleanSlug);
                    const cleanTier = tier && /^x\d+$/i.test(String(tier).trim()) ? String(tier).trim().toLowerCase() : null;
                    badges.push({
                        name: cleanName,
                        slug: cleanSlug,
                        imageUrl: cleanImage,
                        tier: cleanTier,
                        url: `https://github.com/${encodeURIComponent(cleanUser)}?achievement=${encodeURIComponent(cleanSlug)}&tab=achievements`,
                    });
                };
                // Primary parse: <details> blocks containing achievement-card <summary> + <details-dialog src=".../achievements/<slug>/detail">
                const cardBlockRegex = /<summary[^>]*class="[^"]*\bachievement-card\b[^"]*"[^>]*>([\s\S]*?)<\/summary>(?:[\s\S]{0,400}?src="[^"]*\/achievements\/([a-z0-9-]+)\/detail[^"]*")?/gi;
                let match;
                while ((match = cardBlockRegex.exec(html)) !== null) {
                    const cardHtml = match[1] || '';
                    const dialogSlug = match[2] || '';
                    const imgMatch = cardHtml.match(/<img[^>]*class="[^"]*\bachievement-badge-card\b[^"]*"[^>]*>/i) || cardHtml.match(/<img[^>]*>/i);
                    if (!imgMatch)
                        continue;
                    const imgTag = imgMatch[0];
                    const srcMatch = imgTag.match(/\bsrc="([^"]+)"/i);
                    const altMatch = imgTag.match(/\balt="([^"]+)"/i);
                    const titleMatch = cardHtml.match(/<h3[^>]*>([^<]+)<\/h3>/i);
                    const tierMatch = cardHtml.match(/achievement-tier-label[^>]*>\s*(x\d+)\s*</i) || cardHtml.match(/<span[^>]*class="[^"]*\bLabel\b[^"]*"[^>]*>\s*(x\d+)\s*<\/span>/i);
                    addBadge({
                        name: titleMatch?.[1] || altMatch?.[1] || '',
                        slug: dialogSlug,
                        imageUrl: srcMatch?.[1] || '',
                        tier: tierMatch?.[1] || null,
                    });
                }
                // Fallback parse: sidebar achievement badge imgs if card layout wasn't matched
                if (badges.length === 0) {
                    const sidebarImgRegex = /<img[^>]*class="[^"]*\bachievement-badge-sidebar\b[^"]*"[^>]*>/gi;
                    let sMatch;
                    while ((sMatch = sidebarImgRegex.exec(html)) !== null) {
                        const imgTag = sMatch[0];
                        const srcMatch = imgTag.match(/\bsrc="([^"]+)"/i);
                        const altMatch = imgTag.match(/\balt="([^"]+)"/i);
                        const hoverSlugMatch = imgTag.match(/\/achievements\/([a-z0-9-]+)\/detail/i);
                        const afterSnippet = html.slice(sMatch.index + imgTag.length, sMatch.index + imgTag.length + 250);
                        const tierMatch = afterSnippet.match(/achievement-tier-label[^>]*>\s*(x\d+)\s*</i);
                        addBadge({
                            name: altMatch?.[1] || '',
                            slug: hoverSlugMatch?.[1] || '',
                            imageUrl: srcMatch?.[1] || '',
                            tier: tierMatch?.[1] || null,
                        });
                    }
                }
                return badges;
            }
            catch (e) {
                console.warn('Could not fetch GitHub achievements:', e);
                return [];
            }
        };
        // Kick off achievements fetch in parallel with profile/repos/contributions
        const achievementsPromise = fetchGitHubAchievements();
        // 1. Fetch User Profile
        const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, { headers, cache: 'no-store' });
        if (!userRes.ok) {
            // If rate-limited (403/429), serve stale cache if available, otherwise tell client to try directly
            if (userRes.status === 403 || userRes.status === 429) {
                if (cached) {
                    return res.json({ success: true, ...cached.data, cached: true, stale: true });
                }
                return res.status(429).json({ success: false, error: 'GitHub API rate limit exceeded. Please try again shortly.' });
            }
            if (userRes.status === 404) {
                return res.status(404).json({ success: false, error: `GitHub user "${cleanUser}" not found` });
            }
            return res.status(userRes.status).json({ success: false, error: 'Failed to fetch GitHub profile' });
        }
        const userData = await userRes.json();
        // 2. Fetch ALL User Repositories (paginated up to 300 repos) for accurate real-time stars
        const reposData = [];
        let reposFetchOk = false;
        for (let page = 1; page <= 3; page++) {
            const reposRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?per_page=100&type=owner&sort=pushed&page=${page}`, { headers, cache: 'no-store' });
            if (!reposRes.ok)
                break;
            reposFetchOk = true;
            const batch = await reposRes.json();
            if (!Array.isArray(batch) || batch.length === 0)
                break;
            reposData.push(...batch);
            if (batch.length < 100)
                break;
        }
        if (!reposFetchOk && cached?.data?.stats) {
            // Preserve previous known star/fork counts instead of zeroing out on transient repo rate-limit
            return res.json({ success: true, ...cached.data, cached: true, stale: true });
        }
        // Aggregate statistics
        let totalStars = 0;
        let totalForks = 0;
        const languageCounts = {};
        const popularReposList = [];
        reposData.forEach(r => {
            totalStars += Number(r.stargazers_count) || 0;
            totalForks += Number(r.forks_count) || 0;
            if (r.language) {
                languageCounts[r.language] = (languageCounts[r.language] || 0) + 1;
            }
            popularReposList.push({
                id: r.id,
                name: r.name,
                fullName: r.full_name,
                description: r.description || 'Open-source software project.',
                language: r.language || 'Code',
                languageColor: LANGUAGE_COLORS[r.language] || '#6366f1',
                stars: Number(r.stargazers_count) || 0,
                forks: Number(r.forks_count) || 0,
                htmlUrl: r.html_url,
                homepage: r.homepage || '',
                topics: r.topics || [],
                updatedAt: r.updated_at,
                isFork: r.fork
            });
        });
        // Sort popular repos by stars and forks (preferring non-forks)
        popularReposList.sort((a, b) => {
            const scoreA = a.stars * 3 + a.forks * 2 + (a.isFork ? 0 : 4);
            const scoreB = b.stars * 3 + b.forks * 2 + (b.isFork ? 0 : 4);
            return scoreB - scoreA;
        });
        // Language Distribution calculation
        const totalLangProjects = Object.values(languageCounts).reduce((a, b) => a + b, 0) || 1;
        const languages = Object.entries(languageCounts)
            .map(([name, count]) => ({
            name,
            count,
            percentage: Math.round((count / totalLangProjects) * 100),
            color: LANGUAGE_COLORS[name] || '#8b5cf6'
        }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);
        // 3. Fetch Recent Public Events for Commits
        let recentCommits = [];
        try {
            const eventsRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}/events/public?per_page=40`, { headers, cache: 'no-store' });
            if (eventsRes.ok) {
                const events = await eventsRes.json();
                const pushEvents = (Array.isArray(events) ? events : []).filter(e => e.type === 'PushEvent');
                for (const pe of pushEvents) {
                    const repoName = pe.repo?.name || '';
                    const commits = pe.payload?.commits || [];
                    for (const c of commits) {
                        recentCommits.push({
                            sha: (c.sha || '').substring(0, 7),
                            message: c.message || 'Updated codebase',
                            repo: repoName.replace(`${cleanUser}/`, ''),
                            repoFullName: repoName,
                            repoUrl: `https://github.com/${repoName}`,
                            date: pe.created_at,
                            url: `https://github.com/${repoName}/commit/${c.sha}`
                        });
                        if (recentCommits.length >= 8)
                            break;
                    }
                    if (recentCommits.length >= 8)
                        break;
                }
            }
        }
        catch (e) {
            console.warn('Could not fetch events for commits:', e);
        }
        // 4. Fetch Contributions Calendar for previous 12 months from current date
        let contributions = {
            totalLastYear: 0,
            days: []
        };
        try {
            const fetched = await fetchLast12MonthsContribs();
            if (fetched) {
                contributions = fetched;
            }
        }
        catch (e) {
            console.warn('Could not fetch external contributions, constructing activity calendar:', e);
        }
        // If external calendar API was unavailable, generate empty 365-day window ending today
        if (!contributions.days || contributions.days.length === 0) {
            const days = [];
            const now = new Date();
            let totalFallback = 0;
            for (let i = 364; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
                const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                const count = recentCommits.filter(c => c.date?.startsWith(dateStr)).length;
                totalFallback += count;
                const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4;
                days.push({ date: dateStr, count, level });
            }
            contributions = {
                totalLastYear: totalFallback,
                days
            };
        }
        const achievements = await achievementsPromise;
        const payload = {
            user: {
                login: userData.login,
                name: userData.name || userData.login,
                avatarUrl: userData.avatar_url,
                bio: userData.bio || '',
                location: userData.location || '',
                publicRepos: userData.public_repos ?? reposData.length,
                followers: userData.followers || 0,
                following: userData.following || 0,
                htmlUrl: userData.html_url,
                createdAt: userData.created_at
            },
            stats: {
                totalRepos: userData.public_repos ?? reposData.length,
                totalStars,
                totalForks,
                totalCommitsLastYear: contributions.totalLastYear,
                topLanguage: languages[0]?.name || ''
            },
            languages,
            popularRepos: popularReposList.slice(0, 6),
            recentCommits: recentCommits.slice(0, 6),
            contributions,
            achievements: achievements.length > 0 ? achievements : (cached?.data?.achievements || [])
        };
        ghActivityCache.set(cacheKey, { timestamp: Date.now(), data: payload });
        res.json({ success: true, ...payload });
    }
    catch (err) {
        console.error('Error fetching GitHub activity:', err);
        res.status(500).json({ success: false, error: err.message || 'Failed to fetch GitHub activity' });
    }
});
app.post('/api/resume/upload-and-parse', async (req, res) => {
    const { fileName, fileBase64, mimeType } = req.body || {};
    if (!fileBase64) {
        return res.status(400).json({ success: false, error: 'No resume file provided' });
    }
    try {
        // 1. Decode base64 to buffer
        const matches = fileBase64.match(/^data:([^;]+);base64,(.+)$/);
        const buffer = matches ? Buffer.from(matches[2], 'base64') : Buffer.from(fileBase64, 'base64');
        // Save resume to media library (strictly confined to MEDIA_DIR)
        const ext = sanitizeFileExtension(fileName || 'resume.pdf', '.pdf');
        const safeBaseName = path.basename(fileName || 'resume', path.extname(fileName || 'resume.pdf')).replace(/[^a-zA-Z0-9_-]/g, '_');
        const uniqueFileName = `resume_${Date.now()}_${safeBaseName}${ext}`;
        const filePath = resolveSafeMediaPath(uniqueFileName);
        if (!filePath) {
            return res.status(400).json({ success: false, error: 'Invalid resume file name' });
        }
        fs.writeFileSync(filePath, buffer);
        const resumeFileUrl = `/media-files/${uniqueFileName}`;
        // 2. Extract plain text (and embedded PDF hyperlinks) from DOCX, PDF, or plain text
        let extractedText = '';
        let pdfLinks = [];
        let pdfLinkDetails = [];
        const lowerName = (fileName || '').toLowerCase();
        const isDocx = lowerName.endsWith('.docx') || (mimeType || '').includes('wordprocessingml');
        try {
            if (isDocx) {
                const docxRes = await mammoth.extractRawText({ buffer });
                extractedText = (docxRes.value || '').trim();
            }
            else if (lowerName.endsWith('.pdf') || (mimeType || '').includes('pdf')) {
                const pdfRes = await extractTextFromPdf(buffer);
                extractedText = pdfRes.text;
                pdfLinks = pdfRes.links || [];
                pdfLinkDetails = pdfRes.linkDetails || [];
            }
            else {
                extractedText = buffer.toString('utf-8');
            }
        }
        catch {
            extractedText = buffer.toString('utf-8');
        }
        if (!extractedText.trim()) {
            return res.status(422).json({
                success: false,
                error: 'Unable to extract text from this file. Please ensure the document is not an empty scanned image without OCR.'
            });
        }
        // 3. Structured extraction using Gemini API
        const ai = getGemini();
        let structuredData = null;
        if (ai) {
            const embeddedLinksNote = pdfLinkDetails.length > 0
                ? `\n\n--- EMBEDDED HYPERLINKS FOUND IN PDF ---\n${pdfLinkDetails.map((l) => `- ${l.text || 'Link'}: ${l.url}`).join('\n')}`
                : '';
            const systemPrompt = `You are a strict, highly accurate Computer Science Resume Parser.
Analyze the following resume text and extract structured portfolio data.
CRITICAL RULES:
- NEVER invent, hallucinate, or extrapolate information not explicitly present in the text.
- If a detail (such as CGPA, GitHub link, or dates) is missing or ambiguous, omit it or set it to null.
- Extract EVERY project listed under Projects / Academic Projects / Personal Projects / Technical Projects. Match embedded PDF hyperlinks (GitHub / Demo URLs) to the corresponding project's githubUrl and demoUrl whenever present. Include concise bullet highlights in "features" and technologies in "technologies".
- Extract EVERY certification, online course, and skill badge (including those listed under Academic Awards & Achievements) into the "certifications" array with "name", "issuingOrganization", "issueDate", "credentialId", "credentialUrl", and "description".
- Extract ONLY awards, honors, scholarships, competition/hackathon results, and notable non-certification accomplishments into the "achievements" array (do NOT put certifications, courses, or skill badges here). Capture "title", "organization", "date", "positionOrResult" (e.g., Winner, Finalist, 1st Place), "description", and "externalUrl" if present.
- Organize items into accurate categories.
- For skills, identify individual technology names and categorize them into: 'Programming Languages', 'Web Development', 'AI / Machine Learning', 'Databases', 'Cloud & DevOps', 'Developer Tools', 'Core CS & Systems', or 'Other Technologies'.
- Return ONLY valid, RFC8259-compliant JSON matching this structure:
{
  "personal": {
    "name": string,
    "title": string,
    "headline": string,
    "email": string,
    "phone": string,
    "location": string,
    "shortIntro": string,
    "bio": string,
    "currentEducation": string
  },
  "education": [
    {
      "institution": string,
      "degree": string,
      "fieldOfStudy": string,
      "startYear": string,
      "endYear": string,
      "grade": string,
      "location": string,
      "relevantCoursework": string[]
    }
  ],
  "skills": [
    {
      "name": string,
      "category": string,
      "proficiency": string
    }
  ],
  "experience": [
    {
      "organization": string,
      "role": string,
      "startDate": string,
      "endDate": string,
      "location": string,
      "employmentType": string,
      "description": string,
      "responsibilities": string[],
      "technologies": string[]
    }
  ],
  "projects": [
    {
      "title": string,
      "category": string,
      "shortDescription": string,
      "detailedDescription": string,
      "technologies": string[],
      "githubUrl": string,
      "demoUrl": string,
      "features": string[]
    }
  ],
  "certifications": [
    {
      "name": string,
      "issuingOrganization": string,
      "issueDate": string,
      "credentialId": string,
      "credentialUrl": string,
      "description": string
    }
  ],
  "achievements": [
    {
      "title": string,
      "organization": string,
      "date": string,
      "description": string,
      "positionOrResult": string,
      "externalUrl": string
    }
  ],
  "hackathons": [
    {
      "name": string,
      "projectTitle": string,
      "organizer": string,
      "date": string,
      "award": string,
      "description": string,
      "technologies": string[]
    }
  ],
  "socialLinks": [
    {
      "platform": string,
      "url": string,
      "label": string
    }
  ],
  "summaryNote": string
}`;
            try {
                structuredData = await extractStructuredWithGemini(ai, systemPrompt, `${extractedText}${embeddedLinksNote}`);
            }
            catch (genAiErr) {
                console.log('[Gemini] Model extraction yielded to heuristic fallback parser.');
            }
        }
        // Heuristic fallback if Gemini API is unavailable or had an error
        if (!structuredData) {
            structuredData = parseResumeHeuristically(extractedText, pdfLinks);
        }
        else {
            // Backfill projects/achievements from deterministic parser if Gemini missed them
            const heuristicSupplement = parseResumeHeuristically(extractedText, pdfLinks);
            if ((!Array.isArray(structuredData.projects) || structuredData.projects.length === 0) && heuristicSupplement.projects.length > 0) {
                structuredData.projects = heuristicSupplement.projects;
            }
            if ((!Array.isArray(structuredData.achievements) || structuredData.achievements.length === 0) && heuristicSupplement.achievements.length > 0) {
                structuredData.achievements = heuristicSupplement.achievements;
            }
            if ((!Array.isArray(structuredData.certifications) || structuredData.certifications.length === 0) && heuristicSupplement.certifications.length > 0) {
                structuredData.certifications = heuristicSupplement.certifications;
            }
            // Move any certification/course/badge items that Gemini still put inside achievements
            if (Array.isArray(structuredData.achievements) && structuredData.achievements.length > 0) {
                const certRegex = /\b(certif(?:ied|ication|icate)|skill\s+badge|course\s+via|coursera|udemy|simplilearn)\b/i;
                const awardRegex = /\b(finalist|semi[\s-]?finalist|winner|runner[\s-]?up|place|rank|prize|medal|hackathon|competition|scholarship|awarded|honored|honour)\b/i;
                const existingCertNames = new Set((structuredData.certifications || []).map((c) => String(c?.name || '').toLowerCase().trim()));
                const pureAch = [];
                const movedCerts = [...(structuredData.certifications || [])];
                for (const ach of structuredData.achievements) {
                    const blob = `${ach?.title || ''} ${ach?.description || ''} ${ach?.positionOrResult || ''}`;
                    if (certRegex.test(blob) && !awardRegex.test(blob)) {
                        const certName = String(ach?.title || '').trim();
                        if (certName && !existingCertNames.has(certName.toLowerCase())) {
                            existingCertNames.add(certName.toLowerCase());
                            movedCerts.push({
                                name: certName,
                                issuingOrganization: ach?.organization || '',
                                issueDate: ach?.date || '',
                                credentialId: '',
                                credentialUrl: ach?.externalUrl || '',
                                description: ach?.description || ''
                            });
                        }
                    }
                    else {
                        pureAch.push(ach);
                    }
                }
                structuredData.achievements = pureAch;
                structuredData.certifications = movedCerts;
            }
        }
        // Assign unique IDs to every extracted list item for safe client-side diffing
        const addIds = (list = [], prefix) => list.map((item, idx) => ({
            ...item,
            id: `extracted-${prefix}-${Date.now()}-${idx}`,
            order: idx + 1
        }));
        if (structuredData.education)
            structuredData.education = addIds(structuredData.education, 'edu');
        if (structuredData.skills)
            structuredData.skills = addIds(structuredData.skills, 'sk');
        if (structuredData.experience)
            structuredData.experience = addIds(structuredData.experience, 'exp');
        if (structuredData.projects)
            structuredData.projects = addIds(structuredData.projects, 'proj');
        if (structuredData.certifications)
            structuredData.certifications = addIds(structuredData.certifications, 'cert');
        if (structuredData.achievements)
            structuredData.achievements = addIds(structuredData.achievements, 'ach');
        if (structuredData.hackathons)
            structuredData.hackathons = addIds(structuredData.hackathons, 'hack');
        const isPdfBuffer = lowerName.endsWith('.pdf') || (mimeType || '').includes('pdf');
        const inlineDataUrl = isPdfBuffer && buffer.length <= 450 * 1024
            ? `data:application/pdf;base64,${buffer.toString('base64')}`
            : undefined;
        // Create a new Resume Version object
        const newResumeVersion = {
            id: `res-${Date.now()}`,
            fileName: fileName || 'Uploaded_Resume.pdf',
            fileSize: buffer.length,
            uploadedAt: new Date().toISOString(),
            fileUrl: resumeFileUrl,
            ...(inlineDataUrl ? { fileDataUrl: inlineDataUrl } : {}),
            isActive: false, // will become active upon explicit publish
            parsedSummary: `Extracted ${structuredData.skills?.length || 0} skills, ${structuredData.projects?.length || 0} projects, ${structuredData.achievements?.length || 0} achievements, ${structuredData.experience?.length || 0} experiences, ${structuredData.education?.length || 0} education entries.`
        };
        res.json({
            success: true,
            extractedData: structuredData,
            resumeVersion: newResumeVersion,
            extractedCharacterCount: extractedText.length
        });
    }
    catch (err) {
        console.error('Resume upload & parse failure:', err);
        res.status(500).json({ success: false, error: err.message || 'Failed to process resume PDF' });
    }
});
// -------------------------------------------------------------
// PDF Text Extraction & Resilient Gemini AI Parsing
// -------------------------------------------------------------
async function extractTextFromPdf(buffer) {
    let text = '';
    const linkDetails = [];
    const links = [];
    try {
        // 1. pdf-parse v2+ PDFParse class (lineThreshold preserves line breaks for section/bullet parsing)
        if (pdfParse && typeof pdfParse.PDFParse === 'function') {
            const parser = new pdfParse.PDFParse({ data: buffer });
            const result = await parser.getText({ lineThreshold: 2 });
            if (result && typeof result.text === 'string' && result.text.trim()) {
                text = result.text;
            }
            // Extract embedded hyperlink annotations across all pages (GitHub / Demo URLs)
            try {
                const info = await parser.getInfo({ parsePageInfo: true });
                const pages = Array.isArray(info?.pages) ? info.pages : [];
                for (const page of pages) {
                    const pageLinks = Array.isArray(page?.links) ? page.links : [];
                    for (const l of pageLinks) {
                        const url = typeof l?.url === 'string' ? l.url.trim() : '';
                        if (url && !links.includes(url)) {
                            links.push(url);
                            linkDetails.push({ url, text: typeof l?.text === 'string' ? l.text.trim() : '' });
                        }
                    }
                }
            }
            catch (_) { }
            try {
                await parser.destroy();
            }
            catch (_) { }
            if (text.trim()) {
                return { text, links, linkDetails };
            }
        }
        // 2. pdf-parse legacy v1 function call
        if (typeof pdfParse === 'function') {
            const data = await pdfParse(buffer);
            if (data && typeof data.text === 'string' && data.text.trim()) {
                return { text: data.text, links, linkDetails };
            }
        }
    }
    catch (pdfErr) {
        // Proceed to text stream extraction fallback
    }
    // 3. Fallback: Extract ASCII text stream operators from binary PDF if standard parser fails
    try {
        const rawStr = buffer.toString('binary');
        const textMatches = [];
        const streamRegex = /BT[\s\S]*?ET/g;
        let match;
        while ((match = streamRegex.exec(rawStr)) !== null) {
            const strMatches = match[0].match(/\(([^()]*)\)/g);
            if (strMatches) {
                textMatches.push(strMatches.map(s => s.slice(1, -1)).join(' '));
            }
        }
        if (textMatches.length > 0) {
            return { text: textMatches.join('\n'), links, linkDetails };
        }
    }
    catch (_) { }
    return { text: buffer.toString('utf-8'), links, linkDetails };
}
const CANDIDATE_GEMINI_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.8-flash'];
async function extractStructuredWithGemini(ai, systemPrompt, extractedText) {
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    for (const model of CANDIDATE_GEMINI_MODELS) {
        let attempts = 0;
        const maxAttempts = 2;
        while (attempts < maxAttempts) {
            attempts++;
            try {
                const response = await ai.models.generateContent({
                    model,
                    contents: [
                        {
                            role: 'user',
                            parts: [
                                { text: systemPrompt },
                                { text: `\n\n--- RESUME DOCUMENT CONTENT ---\n${extractedText.substring(0, 40000)}` }
                            ]
                        }
                    ],
                    config: {
                        responseMimeType: 'application/json'
                    }
                });
                let rawJson = response.text?.trim() || '';
                if (rawJson.startsWith('```')) {
                    rawJson = rawJson.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
                }
                if (rawJson) {
                    const parsed = JSON.parse(rawJson);
                    return parsed;
                }
            }
            catch (err) {
                const errMsg = err?.message || String(err);
                const status = err?.status || err?.code || err?.statusCode || (errMsg.includes('503') ? 503 : 0);
                const isTransient = status === 503 || status === 429 || errMsg.includes('high demand') || errMsg.includes('UNAVAILABLE');
                if (isTransient && attempts < maxAttempts) {
                    console.log(`[Gemini] Model ${model} is experiencing temporary high demand (503). Retrying in 1.5s (attempt ${attempts}/${maxAttempts})...`);
                    await wait(1500);
                    continue;
                }
                console.log(`[Gemini] Model ${model} unavailable (${status || 'busy'}). Trying alternate candidate model...`);
                break; // try next candidate model
            }
        }
    }
    return null;
}
// Heuristic fallback text parser when AI key is absent or all models fail
function parseResumeHeuristically(text, pdfLinks = []) {
    return {
        ...parseResumeTextClient(text, pdfLinks),
        summaryNote: 'Extracted via structured resume parsing.'
    };
}
// Always return JSON for unknown /api routes and API body-parser/runtime errors
app.use('/api', (req, res) => {
    res.status(404).json({ success: false, error: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});
app.use((err, req, res, next) => {
    if (req.path.startsWith('/api')) {
        const status = err.status || err.statusCode || 500;
        return res.status(status).json({
            success: false,
            error: status === 413
                ? 'Uploaded file exceeds the 50MB server limit.'
                : (err.message || 'Server error processing request')
        });
    }
    next(err);
});
// -------------------------------------------------------------
// Vite Middleware / SPA Static Fallback
// -------------------------------------------------------------
async function startServer() {
    if (process.env.NODE_ENV !== 'production') {
        const vite = await createViteServer({
            server: { middlewareMode: true },
            appType: 'spa',
        });
        app.use(vite.middlewares);
    }
    else {
        const distPath = path.join(process.cwd(), 'dist');
        app.use(express.static(distPath));
        app.get('*', (req, res) => {
            res.sendFile(path.join(distPath, 'index.html'));
        });
    }
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://0.0.0.0:${PORT}`);
    });
}
startServer();
