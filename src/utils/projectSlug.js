const slugify = (value) => value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
export function getProjectSlug(project) {
    const fromTitle = project.title ? slugify(project.title) : '';
    if (fromTitle)
        return fromTitle;
    if (project.id)
        return slugify(project.id);
    return 'project';
}
export function findProjectBySlug(projects, slug) {
    if (!slug || !Array.isArray(projects))
        return undefined;
    const normalized = slugify(decodeURIComponent(slug));
    return projects.find((p) => {
        const titleSlug = getProjectSlug(p);
        const idSlug = p.id ? slugify(p.id) : '';
        return titleSlug === normalized || idSlug === normalized;
    });
}
export function getProjectPath(project) {
    return `/projects/${getProjectSlug(project)}`;
}
