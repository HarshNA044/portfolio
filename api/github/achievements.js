const ALLOWED_ASSET_HOSTS = new Set(['github.githubassets.com']);

export function sanitizeGitHubUsername(raw) {
    if (!raw)
        return '';
    const cleaned = String(raw)
        .trim()
        .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
        .replace(/^@/, '')
        .replace(/\/$/, '')
        .split(/[/?#]/)[0];
    if (!cleaned || cleaned.toLowerCase() === 'http' || cleaned.toLowerCase() === 'https') {
        return '';
    }
    if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(cleaned)) {
        return '';
    }
    return cleaned;
}

function isAllowedGitHubAssetUrl(rawUrl) {
    try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== 'https:')
            return false;
        const host = parsed.hostname.toLowerCase();
        return ALLOWED_ASSET_HOSTS.has(host) || host.endsWith('.githubusercontent.com');
    }
    catch {
        return false;
    }
}

function decodeBasicEntities(str) {
    return String(str || '')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .trim();
}

export function parseGitHubAchievementsHtml(html, cleanUser) {
    if (!html || typeof html !== 'string')
        return [];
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

    // Primary parse: <summary class="...achievement-card..."> + <details-dialog src=".../achievements/<slug>/detail">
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
        const tierMatch = cardHtml.match(/achievement-tier-label[^>]*>\s*(x\d+)\s*</i)
            || cardHtml.match(/<span[^>]*class="[^"]*\bLabel\b[^"]*"[^>]*>\s*(x\d+)\s*<\/span>/i);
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

export async function fetchGitHubAchievements(rawUser) {
    const cleanUser = sanitizeGitHubUsername(rawUser);
    if (!cleanUser)
        return [];
    try {
        const achRes = await fetch(`https://github.com/${encodeURIComponent(cleanUser)}?tab=achievements`, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; Portfolio-App/1.0)',
                'Accept': 'text/html,application/xhtml+xml',
                'Accept-Language': 'en-US,en;q=0.9',
            },
            cache: 'no-store',
        });
        if (!achRes.ok)
            return [];
        const html = await achRes.text();
        return parseGitHubAchievementsHtml(html, cleanUser);
    }
    catch {
        return [];
    }
}

function readUsernameFromRequest(req) {
    if (req.query?.username)
        return req.query.username;
    if (req.body) {
        if (typeof req.body === 'string') {
            try {
                const parsed = JSON.parse(req.body);
                return parsed?.username || '';
            }
            catch {
                return '';
            }
        }
        return req.body.username || '';
    }
    return '';
}

export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.status(204).end();
    }
    if (req.method !== 'GET' && req.method !== 'POST') {
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }
    const cleanUser = sanitizeGitHubUsername(readUsernameFromRequest(req));
    if (!cleanUser) {
        return res.status(400).json({ success: false, error: 'Valid GitHub username is required' });
    }
    const achievements = await fetchGitHubAchievements(cleanUser);
    return res.status(200).json({ success: true, username: cleanUser, achievements });
}
