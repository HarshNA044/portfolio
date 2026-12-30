export function parseGitHubRepoTarget(rawInput) {
    if (!rawInput || typeof rawInput !== 'string')
        return null;
    const trimmed = rawInput.trim();
    if (!trimmed)
        return null;
    // Strip protocol/host prefix if present; reject non-GitHub URLs explicitly
    if (/^https?:\/\//i.test(trimmed) && !/^https?:\/\/(www\.)?github\.com\//i.test(trimmed)) {
        return null;
    }
    const withoutHost = trimmed
        .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
        .replace(/^github\.com\//i, '')
        .split(/[?#]/)[0]
        .replace(/\/+$/, '');
    const parts = withoutHost.split('/').filter(Boolean);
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
    let branchHint = '';
    if ((parts[2] === 'tree' || parts[2] === 'blob') && parts[3]) {
        branchHint = parts[3];
    }
    return { owner, repo, branchHint };
}

function decodeBase64Utf8(b64) {
    const clean = String(b64 || '').replace(/\s+/g, '');
    return Buffer.from(clean, 'base64').toString('utf8');
}

function extractBranchFromDownloadUrl(downloadUrl, fallbackBranch = 'main') {
    const match = String(downloadUrl || '').match(/^https?:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/([^/]+)\//i);
    return match?.[1] ? decodeURIComponent(match[1]) : fallbackBranch;
}

export async function fetchGitHubReadmeServer(rawUrl) {
    const target = parseGitHubRepoTarget(rawUrl);
    if (!target) {
        return {
            success: false,
            status: 400,
            error: 'Invalid GitHub repository URL. Use https://github.com/owner/repo',
        };
    }
    const { owner, repo, branchHint } = target;
    const headers = {
        'User-Agent': 'Portfolio-App',
        'Accept': 'application/vnd.github+json',
    };
    if (process.env.GITHUB_TOKEN) {
        headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    // 1. Primary: GitHub REST API /readme endpoint (finds exact default branch & any README filename/casing)
    let apiStatus = 0;
    try {
        const readmeRes = await fetch(
            `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
            { headers, cache: 'no-store' }
        );
        apiStatus = readmeRes.status;
        if (readmeRes.ok) {
            const json = await readmeRes.json();
            if (json?.content) {
                const content = decodeBase64Utf8(json.content);
                if (content.trim()) {
                    const branch = extractBranchFromDownloadUrl(json.download_url, branchHint || 'main');
                    return {
                        success: true,
                        content,
                        owner,
                        repo,
                        branch,
                        filename: json.name || json.path || 'README.md',
                        htmlUrl: json.html_url || `https://github.com/${owner}/${repo}`,
                    };
                }
            }
        }
    }
    catch {
        // Proceed to raw.githubusercontent.com fallback
    }

    // 2. Discover default_branch via /repos if available
    let discoveredBranch = '';
    if (apiStatus !== 404 && apiStatus !== 403 && apiStatus !== 429) {
        try {
            const repoRes = await fetch(
                `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
                { headers, cache: 'no-store' }
            );
            if (repoRes.ok) {
                const repoJson = await repoRes.json();
                discoveredBranch = repoJson?.default_branch || '';
            }
        }
        catch { }
    }

    // 3. Fallback: try raw.githubusercontent.com across branches & README filename variants (no API rate limit)
    const branches = Array.from(new Set([branchHint, discoveredBranch, 'main', 'master', 'dev'].filter(Boolean)));
    const fileVariants = ['README.md', 'Readme.md', 'readme.md', 'README.MD', 'README', 'README.rst', 'README.txt'];
    for (const branch of branches) {
        for (const file of fileVariants) {
            try {
                const rawRes = await fetch(
                    `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${file}`,
                    { cache: 'no-store' }
                );
                if (rawRes.ok) {
                    const content = await rawRes.text();
                    if (content && content.trim()) {
                        return {
                            success: true,
                            content,
                            owner,
                            repo,
                            branch,
                            filename: file,
                            htmlUrl: `https://github.com/${owner}/${repo}/blob/${branch}/${file}`,
                        };
                    }
                }
            }
            catch { }
        }
    }

    return {
        success: false,
        status: apiStatus === 404 ? 404 : 404,
        error: apiStatus === 404
            ? `No public README found for ${owner}/${repo} (check if the repo exists or is private).`
            : `Could not find a README.md file in ${owner}/${repo}.`,
    };
}

function readUrlFromRequest(req) {
    if (req.query?.url)
        return req.query.url;
    if (req.query?.githubUrl)
        return req.query.githubUrl;
    if (req.body) {
        if (typeof req.body === 'string') {
            try {
                const parsed = JSON.parse(req.body);
                return parsed?.url || parsed?.githubUrl || '';
            }
            catch {
                return '';
            }
        }
        return req.body.url || req.body.githubUrl || '';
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
    const rawUrl = readUrlFromRequest(req);
    const result = await fetchGitHubReadmeServer(rawUrl);
    if (!result.success) {
        return res.status(result.status || 404).json({ success: false, error: result.error });
    }
    return res.status(200).json(result);
}
