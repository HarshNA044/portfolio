export const DEFAULT_HOME_SECTION_ORDER = [
    'hero',
    'projects',
    'skills',
    'achievements',
    'certifications',
    'about',
    'githubActivity',
    'experience',
];

export const HOME_SECTION_META = {
    hero: {
        label: 'Hero Section',
        description: 'Centered headline, intro bio, action buttons, and interactive wave background.',
    },
    projects: {
        label: 'Featured Projects',
        description: 'Showcases your featured case studies on the Home page.',
    },
    skills: {
        label: 'Skills Section',
        description: 'Frontend, Backend, Database, and Tools technology chips.',
    },
    achievements: {
        label: 'Achievements Section',
        description: 'Honors, competition milestones, and awards fetched from your resume.',
    },
    certifications: {
        label: 'Certifications Section',
        description: 'Verified courses, certifications, and skill badges shown separately on Home.',
    },
    about: {
        label: 'About Section',
        description: 'Bio introduction, role, focus, and education details.',
    },
    githubActivity: {
        label: 'GitHub Activity Card',
        description: 'Live stats, achievement badges, language breakdown, and contribution heatmap.',
    },
    experience: {
        label: 'Experience Section',
        description: 'Scroll-linked career and experience timeline.',
    },
};

const VALID_HOME_KEYS = new Set(DEFAULT_HOME_SECTION_ORDER);

/**
 * Returns the canonical ordered array of Home page section keys.
 * Uses settings.homeSectionOrder when saved; falls back to the current default
 * order so legacy sectionOrder arrays in older documents do not unexpectedly
 * reshuffle existing sites.
 */
export function resolveHomeSectionOrder(settings) {
    const raw = Array.isArray(settings?.homeSectionOrder) ? settings.homeSectionOrder : [];
    const seen = new Set();
    const ordered = [];

    for (const key of raw) {
        if (VALID_HOME_KEYS.has(key) && !seen.has(key)) {
            seen.add(key);
            ordered.push(key);
        }
    }

    for (const key of DEFAULT_HOME_SECTION_ORDER) {
        if (!seen.has(key)) {
            // Keep existing sites visually stable by placing githubActivity right after about
            if (key === 'githubActivity') {
                const aboutIdx = ordered.indexOf('about');
                if (aboutIdx !== -1) {
                    ordered.splice(aboutIdx + 1, 0, key);
                    continue;
                }
            }
            ordered.push(key);
        }
    }

    return ordered;
}
