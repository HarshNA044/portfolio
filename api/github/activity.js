import { fetchGitHubAchievements, sanitizeGitHubUsername } from './achievements.js';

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
    Vue: '#41b883',
};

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

async function fetchLast12MonthsContribs(cleanUser) {
    const contribRes = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(cleanUser)}?y=last`, {
        cache: 'no-store',
    });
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

    const headers = {
        'User-Agent': 'Portfolio-App',
        'Accept': 'application/vnd.github+json',
    };
    if (process.env.GITHUB_TOKEN) {
        headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    try {
        const achievementsPromise = fetchGitHubAchievements(cleanUser);
        const contribPromise = fetchLast12MonthsContribs(cleanUser).catch(() => null);
        const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}`, {
            headers,
            cache: 'no-store',
        });

        if (!userRes.ok) {
            const achievements = await achievementsPromise;
            if (userRes.status === 403 || userRes.status === 429) {
                return res.status(429).json({
                    success: false,
                    error: 'GitHub API rate limit exceeded. Please try again shortly.',
                    achievements,
                });
            }
            if (userRes.status === 404) {
                return res.status(404).json({
                    success: false,
                    error: `GitHub user "${cleanUser}" not found`,
                });
            }
            return res.status(userRes.status).json({
                success: false,
                error: 'Failed to fetch GitHub profile',
                achievements,
            });
        }

        const userData = await userRes.json();

        // Paginate public repos (up to 300) for accurate real-time star counts
        const reposData = [];
        for (let page = 1; page <= 3; page++) {
            const reposRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?per_page=100&type=owner&sort=pushed&page=${page}`, {
                headers,
                cache: 'no-store',
            });
            if (!reposRes.ok)
                break;
            const batch = await reposRes.json();
            if (!Array.isArray(batch) || batch.length === 0)
                break;
            reposData.push(...batch);
            if (batch.length < 100)
                break;
        }

        let totalStars = 0;
        let totalForks = 0;
        const languageCounts = {};
        reposData.forEach((r) => {
            totalStars += Number(r.stargazers_count) || 0;
            totalForks += Number(r.forks_count) || 0;
            if (r.language) {
                languageCounts[r.language] = (languageCounts[r.language] || 0) + 1;
            }
        });

        const totalLangProjects = Object.values(languageCounts).reduce((a, b) => a + b, 0) || 1;
        const languages = Object.entries(languageCounts)
            .map(([name, count]) => ({
                name,
                count,
                percentage: Math.round((count / totalLangProjects) * 100),
                color: LANGUAGE_COLORS[name] || '#8b5cf6',
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);

        const [fetchedContribs, achievements] = await Promise.all([contribPromise, achievementsPromise]);
        const contributions = fetchedContribs || { totalLastYear: 0, days: [] };

        return res.status(200).json({
            success: true,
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
                createdAt: userData.created_at,
            },
            stats: {
                totalRepos: userData.public_repos ?? reposData.length,
                totalStars,
                totalForks,
                totalCommitsLastYear: contributions.totalLastYear,
                topLanguage: languages[0]?.name || '',
            },
            languages,
            contributions,
            achievements,
        });
    }
    catch (err) {
        return res.status(500).json({
            success: false,
            error: err?.message || 'Failed to fetch GitHub activity',
        });
    }
}
