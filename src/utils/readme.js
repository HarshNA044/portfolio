const README_CACHE_PREFIX = 'gh_readme_cache_v2_';
const README_CACHE_TTL_MS = 2 * 60 * 1000;

export function parseGitHubRepoUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string')
        return null;
    const trimmed = rawUrl.trim();
    if (!trimmed)
        return null;
    if (/^https?:\/\//i.test(trimmed) && !/^https?:\/\/(www\.)?github\.com\//i.test(trimmed)) {
        return null;
    }
    const cleaned = trimmed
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
    if (['users', 'orgs', 'topics', 'explore', 'settings', 'marketplace'].includes(owner.toLowerCase())) {
        return null;
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(owner) || !/^[a-zA-Z0-9._-]+$/.test(repo)) {
        return null;
    }
    const branchHint = (parts[2] === 'tree' || parts[2] === 'blob') && parts[3] ? parts[3] : '';
    return { owner, repo, branchHint };
}

export function getProjectRepoUrl(project, fallbackList = []) {
    if (!project)
        return '';
    const directCandidates = [
        project.githubUrl,
        project.repoUrl,
        project.repository,
        project.sourceUrl,
    ];
    for (const c of directCandidates) {
        const val = String(c || '').trim();
        if (val && parseGitHubRepoUrl(val))
            return val;
    }
    if (Array.isArray(fallbackList) && fallbackList.length > 0) {
        const pSlug = String(project.slug || '').toLowerCase().trim();
        const pId = String(project.id || '').toLowerCase().trim();
        const match = fallbackList.find((item) =>
            (pSlug && String(item.slug || '').toLowerCase().trim() === pSlug) ||
            (pId && String(item.id || '').toLowerCase().trim() === pId)
        );
        if (match?.githubUrl && parseGitHubRepoUrl(match.githubUrl)) {
            return String(match.githubUrl).trim();
        }
    }
    return '';
}

export function slugifyHeading(rawText) {
    return String(rawText || '')
        .toLowerCase()
        .replace(/<[^>]+>/g, '')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '') || 'section';
}

export function stripMarkdownFormatting(text) {
    return String(text || '')
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<[^>]+>/g, '')
        .replace(/[*_~`]/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
}

export function isBadgeImageUrl(rawUrl) {
    const url = String(rawUrl || '').trim().toLowerCase();
    if (!url)
        return false;
    return (
        url.includes('img.shields.io') ||
        url.includes('shields.io/badge') ||
        url.includes('badge.fury.io') ||
        url.includes('badgen.net') ||
        url.includes('forthebadge.com') ||
        url.includes('komarev.com/ghpvc') ||
        url.includes('github-readme-stats') ||
        url.includes('streak-stats') ||
        url.includes('/badge.svg') ||
        url.includes('badge=flat') ||
        url.includes('style=plastic') ||
        url.includes('style=flat') ||
        url.includes('style=for-the-badge')
    );
}

export function resolveGitHubRelativeUrl(rawUrl, meta, kind = 'link') {
    const url = String(rawUrl || '').trim();
    if (!url || !meta?.owner || !meta?.repo)
        return url;
    if (/^(https?:|mailto:|tel:|#|data:)/i.test(url))
        return url;
    const branch = meta.branch || 'main';
    const normalizedPath = url
        .replace(/^\.\//, '')
        .replace(/^\/+/, '');
    if (kind === 'image') {
        return `https://raw.githubusercontent.com/${encodeURIComponent(meta.owner)}/${encodeURIComponent(meta.repo)}/${encodeURIComponent(branch)}/${normalizedPath}`;
    }
    return `https://github.com/${encodeURIComponent(meta.owner)}/${encodeURIComponent(meta.repo)}/blob/${encodeURIComponent(branch)}/${normalizedPath}`;
}

export function stripDuplicateLeadingH1(markdown, projectTitle = '') {
    const raw = String(markdown || '');
    if (!raw.trim())
        return '';
    const match = raw.match(/^\s*(?:#\s+([^\n]+)|<h1[^>]*>([\s\S]*?)<\/h1>)\r?\n?/i);
    if (!match)
        return raw;
    return raw.slice(match[0].length).replace(/^\s+/, '');
}

export function extractReadmeHeadings(markdown) {
    const lines = String(markdown || '').split('\n');
    const headings = [];
    const usedIds = new Map();
    let inFence = false;
    let fenceChar = '';
    for (const rawLine of lines) {
        const trimmed = rawLine.trim();
        const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
        if (fenceMatch) {
            const ch = fenceMatch[1][0];
            if (!inFence) {
                inFence = true;
                fenceChar = ch;
            }
            else if (ch === fenceChar) {
                inFence = false;
                fenceChar = '';
            }
            continue;
        }
        if (inFence)
            continue;
        const hMatch = rawLine.match(/^(#{2,3})\s+(.+?)\s*#*$/);
        if (hMatch) {
            const level = hMatch[1].length;
            const title = stripMarkdownFormatting(hMatch[2]);
            if (!title)
                continue;
            const baseId = slugifyHeading(title);
            const count = usedIds.get(baseId) || 0;
            usedIds.set(baseId, count + 1);
            const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
            headings.push({ id, title, level });
            continue;
        }
        const htmlHMatch = rawLine.match(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/i);
        if (htmlHMatch) {
            const level = Number(htmlHMatch[1]);
            const title = stripMarkdownFormatting(htmlHMatch[2]);
            if (!title)
                continue;
            const baseId = slugifyHeading(title);
            const count = usedIds.get(baseId) || 0;
            usedIds.set(baseId, count + 1);
            const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
            headings.push({ id, title, level });
        }
    }
    return headings;
}

export function extractReadmeContentImages(markdown, meta) {
    const images = [];
    const seen = new Set();
    const raw = String(markdown || '');
    const addImg = (rawSrc, alt = '') => {
        const resolved = resolveGitHubRelativeUrl(rawSrc, meta, 'image');
        if (!resolved || isBadgeImageUrl(resolved) || seen.has(resolved))
            return;
        if (!/^https?:\/\//i.test(resolved))
            return;
        seen.add(resolved);
        images.push({ src: resolved, alt: stripMarkdownFormatting(alt) || 'Project image' });
    };
    const mdImgRe = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    let m;
    while ((m = mdImgRe.exec(raw)) !== null) {
        addImg(m[2], m[1]);
    }
    const htmlImgRe = /<img[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
    while ((m = htmlImgRe.exec(raw)) !== null) {
        const altMatch = m[0].match(/\balt=["']([^"']*)["']/i);
        addImg(m[1], altMatch?.[1] || '');
    }
    return images;
}

/**
 * Converts a README.md file into structured CMS post sections so imported/synced
 * projects preserve headings, paragraphs, lists, task checklists, tables,
 * blockquotes, code blocks, and non-badge images.
 */
export function markdownToSections(markdown, meta = null) {
    const cleaned = String(markdown || '').replace(/\r\n/g, '\n').trim();
    if (!cleaned)
        return [];
    const lines = cleaned.split('\n');
    const sections = [];
    const usedIds = new Map();
    const makeUniqueId = (title) => {
        const base = slugifyHeading(title);
        const c = usedIds.get(base) || 0;
        usedIds.set(base, c + 1);
        return c === 0 ? base : `${base}-${c + 1}`;
    };
    let current = null;
    const ensureSection = (title = 'Overview') => {
        if (!current) {
            current = { id: makeUniqueId(title), title, blocks: [] };
            sections.push(current);
        }
        return current;
    };
    let i = 0;
    let skippedTopH1 = false;
    while (i < lines.length) {
        const prevI = i;
        const rawLine = lines[i];
        const trimmed = rawLine.trim();
        if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) {
            i++;
            continue;
        }
        // Skip first top-level H1 (project title is already shown in the banner)
        if (!skippedTopH1 && (/^#\s+/.test(trimmed) || /^<h1[^>]*>/i.test(trimmed)) && sections.length === 0 && !current) {
            skippedTopH1 = true;
            i++;
            continue;
        }
        // Fenced code block
        const fenceMatch = trimmed.match(/^(`{3,}|~{3,})([\w+-]*)/);
        if (fenceMatch) {
            const fenceToken = fenceMatch[1];
            const lang = fenceMatch[2] || 'text';
            const codeLines = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith(fenceToken[0].repeat(fenceToken.length))) {
                codeLines.push(lines[i]);
                i++;
            }
            if (i < lines.length)
                i++;
            ensureSection('Overview').blocks.push({
                type: 'code',
                language: lang,
                filename: '',
                code: codeLines.join('\n'),
            });
            continue;
        }
        // Markdown H2 or single-line HTML <h2> starts a new section
        const h2Match = trimmed.match(/^##\s+(.+?)\s*#*$/) || trimmed.match(/^<h2[^>]*>([\s\S]*?)<\/h2>$/i);
        if (h2Match) {
            const title = stripMarkdownFormatting(h2Match[1]);
            current = { id: makeUniqueId(title), title: title || 'Section', blocks: [] };
            sections.push(current);
            i++;
            continue;
        }
        // Markdown H3-H6 or single-line HTML <h3>-<h6> becomes a heading block
        const hSubMatch = trimmed.match(/^(#{3,6})\s+(.+?)\s*#*$/) || trimmed.match(/^<h([3-6])[^>]*>([\s\S]*?)<\/h\1>$/i);
        if (hSubMatch) {
            const text = hSubMatch[2];
            const isSmall = hSubMatch[1].length > 3 || ['4', '5', '6'].includes(hSubMatch[1]);
            ensureSection('Overview').blocks.push({
                type: 'heading',
                level: isSmall ? 3 : 2,
                text: stripMarkdownFormatting(text),
            });
            i++;
            continue;
        }
        // Line containing HTML <img> tag(s)
        if (/<img\b/i.test(trimmed)) {
            const imgRe = /<img[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;
            let im;
            let foundImg = false;
            while ((im = imgRe.exec(trimmed)) !== null) {
                const resolvedSrc = resolveGitHubRelativeUrl(im[1], meta, 'image');
                if (resolvedSrc && !isBadgeImageUrl(resolvedSrc)) {
                    const altMatch = im[0].match(/\balt=["']([^"']*)["']/i);
                    ensureSection('Overview').blocks.push({
                        type: 'image',
                        src: resolvedSrc,
                        alt: stripMarkdownFormatting(altMatch?.[1] || '') || 'Project image',
                        caption: '',
                    });
                    foundImg = true;
                }
            }
            const leftoverText = stripMarkdownFormatting(trimmed);
            if (!foundImg && leftoverText) {
                ensureSection('Overview').blocks.push({ type: 'paragraph', text: leftoverText });
            }
            i++;
            continue;
        }
        // Line containing one or more markdown images (e.g. badges or diagrams)
        if (/!\[[^\]]*\]\([^)]+\)/.test(trimmed) && (trimmed.startsWith('![') || trimmed.startsWith('[!['))) {
            const mdImgRe = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
            let mm;
            let foundContentImg = false;
            while ((mm = mdImgRe.exec(trimmed)) !== null) {
                const resolvedSrc = resolveGitHubRelativeUrl(mm[2], meta, 'image');
                if (resolvedSrc && !isBadgeImageUrl(resolvedSrc)) {
                    ensureSection('Overview').blocks.push({
                        type: 'image',
                        src: resolvedSrc,
                        alt: stripMarkdownFormatting(mm[1]) || 'Project image',
                        caption: '',
                    });
                    foundContentImg = true;
                }
            }
            if (!foundContentImg) {
                const nonImgText = stripMarkdownFormatting(
                    trimmed.replace(/\[!\[[^\]]*\]\([^)]+\)\]\([^)]+\)/g, '').replace(/!\[[^\]]*\]\([^)]+\)/g, '')
                );
                if (nonImgText) {
                    ensureSection('Overview').blocks.push({ type: 'paragraph', text: nonImgText });
                }
            }
            i++;
            continue;
        }
        // Markdown table (keep readable lines)
        if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
            const tableLines = [];
            while (i < lines.length) {
                const tl = lines[i].trim();
                if (!tl.startsWith('|'))
                    break;
                if (!/^\|[\s:|-]+\|$/.test(tl)) {
                    const cells = tl.slice(1, -1).split('|').map((c) => stripMarkdownFormatting(c)).filter(Boolean);
                    if (cells.length > 0) {
                        tableLines.push(cells.join(' — '));
                    }
                }
                i++;
            }
            if (tableLines.length > 0) {
                ensureSection('Overview').blocks.push({ type: 'list', ordered: false, items: tableLines });
            }
            if (i === prevI)
                i++;
            continue;
        }
        // Unordered, task, or ordered list
        if (/^[-*+]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
            const ordered = /^\d+\.\s+/.test(trimmed);
            const items = [];
            while (i < lines.length) {
                const lt = lines[i].trim();
                const match = ordered ? lt.match(/^\d+\.\s+(.+)$/) : lt.match(/^[-*+]\s+(.+)$/);
                if (!match)
                    break;
                const itemText = stripMarkdownFormatting(
                    match[1].replace(/^\[([ xX])\]\s+/, (_, chk) => (chk.trim() ? '✓ ' : '○ '))
                );
                if (itemText)
                    items.push(itemText);
                i++;
            }
            if (items.length > 0) {
                ensureSection('Overview').blocks.push({ type: 'list', ordered, items });
            }
            if (i === prevI)
                i++;
            continue;
        }
        // Skip pure HTML wrapper tags
        if (/^<\/?(p|div|br|a|center|details|summary|table|thead|tbody|tr|th|td|ul|ol|li|h[1-6])\b/i.test(trimmed)) {
            const inner = stripMarkdownFormatting(trimmed);
            if (inner) {
                ensureSection('Overview').blocks.push({ type: 'paragraph', text: inner });
            }
            i++;
            continue;
        }
        // Collect paragraph / blockquote lines
        const paraLines = [];
        while (i < lines.length) {
            const pl = lines[i].trim();
            if (!pl || /^#{1,6}\s+/.test(pl) || /^(`{3,}|~{3,})/.test(pl) || /^[-*+]\s+/.test(pl) || /^\d+\.\s+/.test(pl) || /^!\[/.test(pl) || /^\[!\[/.test(pl) || /^[-*_]{3,}$/.test(pl) || (pl.startsWith('|') && pl.endsWith('|')) || /<img\b/i.test(pl) || /^<h[1-6]\b/i.test(pl)) {
                break;
            }
            paraLines.push(pl.replace(/^>\s?/, ''));
            i++;
        }
        const paraText = stripMarkdownFormatting(paraLines.join(' '));
        if (paraText) {
            ensureSection('Overview').blocks.push({ type: 'paragraph', text: paraText });
        }
        // Ironclad safety guard: never allow an iteration to stall without advancing i
        if (i === prevI) {
            i++;
        }
    }
    return sections.filter((s) => s.blocks.length > 0);
}

function decodeBase64Utf8Browser(b64) {
    try {
        const clean = String(b64 || '').replace(/\s+/g, '');
        const binary = atob(clean);
        const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
        return new TextDecoder('utf-8').decode(bytes);
    }
    catch {
        return '';
    }
}

function extractBranchFromDownloadUrl(downloadUrl, fallbackBranch = 'main') {
    const match = String(downloadUrl || '').match(/^https?:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/([^/]+)\//i);
    return match?.[1] ? decodeURIComponent(match[1]) : fallbackBranch;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 5000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    }
    finally {
        clearTimeout(timer);
    }
}

/**
 * Fetches README.md with strict timeouts and fast parallel fallbacks so buttons never get stuck.
 */
export async function fetchRepoReadmeWithStatus(githubUrl, { forceRefresh = false } = {}) {
    const target = parseGitHubRepoUrl(githubUrl);
    if (!target) {
        return {
            ok: false,
            error: 'Invalid GitHub URL. Enter a repo link like https://github.com/owner/repo',
        };
    }
    const { owner, repo, branchHint } = target;
    const cacheKey = `${README_CACHE_PREFIX}${owner.toLowerCase()}_${repo.toLowerCase()}`;
    if (!forceRefresh) {
        try {
            const cachedRaw = sessionStorage.getItem(cacheKey);
            if (cachedRaw) {
                const parsed = JSON.parse(cachedRaw);
                if (parsed?.content && Date.now() - (parsed.timestamp || 0) < README_CACHE_TTL_MS) {
                    return { ok: true, ...parsed };
                }
            }
        }
        catch { }
    }

    const saveCache = (result) => {
        try {
            sessionStorage.setItem(cacheKey, JSON.stringify({ ...result, timestamp: Date.now() }));
        }
        catch { }
    };

    // 1. Try server / Vercel serverless endpoint first (handles any branch, filename casing, GITHUB_TOKEN)
    try {
        const res = await fetchWithTimeout(
            `/api/github/readme?url=${encodeURIComponent(githubUrl)}`,
            { cache: 'no-store' },
            7000
        );
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
            const data = await res.json();
            if (res.ok && data?.success && data?.content) {
                const result = {
                    content: data.content,
                    owner: data.owner || owner,
                    repo: data.repo || repo,
                    branch: data.branch || branchHint || 'main',
                    filename: data.filename || 'README.md',
                };
                saveCache(result);
                return { ok: true, ...result };
            }
            // If backend definitively reported invalid URL or no README found, stop immediately (no redundant retries)
            if ((res.status === 400 || res.status === 404) && data?.error) {
                return { ok: false, error: data.error };
            }
        }
    }
    catch {
        // Backend timed out or unavailable; proceed to fast parallel browser fallback
    }

    // 2. Fast parallel browser fallback across common branches/filenames + GitHub REST /readme
    const branches = Array.from(new Set([branchHint, 'main', 'master'].filter(Boolean)));
    const fileVariants = ['README.md', 'Readme.md', 'readme.md'];
    const rawAttempts = [];
    for (const branch of branches) {
        for (const file of fileVariants) {
            rawAttempts.push(async () => {
                const url = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${file}`;
                const res = await fetchWithTimeout(url, { cache: forceRefresh ? 'no-store' : 'default' }, 4500);
                if (!res.ok)
                    throw new Error(`HTTP ${res.status}`);
                const content = await res.text();
                if (!content || !content.trim())
                    throw new Error('Empty');
                return { content, owner, repo, branch, filename: file };
            });
        }
    }
    const apiAttempt = async () => {
        const res = await fetchWithTimeout(
            `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
            { headers: { Accept: 'application/vnd.github+json' }, cache: forceRefresh ? 'no-store' : 'default' },
            4500
        );
        if (!res.ok)
            throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const content = json?.content ? decodeBase64Utf8Browser(json.content) : '';
        if (!content || !content.trim())
            throw new Error('Empty');
        const branch = extractBranchFromDownloadUrl(json.download_url, branchHint || 'main');
        return { content, owner, repo, branch, filename: json.name || 'README.md' };
    };

    try {
        const result = await Promise.any([...rawAttempts.map((fn) => fn()), apiAttempt()]);
        saveCache(result);
        return { ok: true, ...result };
    }
    catch {
        return {
            ok: false,
            error: `No public README.md found for ${owner}/${repo}. Check the repo URL and visibility.`,
        };
    }
}

export async function fetchRepoReadme(githubUrl, options = {}) {
    const res = await fetchRepoReadmeWithStatus(githubUrl, options);
    return res.ok ? res : null;
}
