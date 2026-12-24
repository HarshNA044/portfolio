import { ProjectItem } from '../types/portfolio';

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export function getProjectSlug(project: ProjectItem): string {
  const fromTitle = project.title ? slugify(project.title) : '';
  if (fromTitle) return fromTitle;
  if (project.id) return slugify(project.id);
  return 'project';
}

export function findProjectBySlug(
  projects: ProjectItem[],
  slug: string
): ProjectItem | undefined {
  if (!slug || !Array.isArray(projects)) return undefined;
  const normalized = slugify(decodeURIComponent(slug));
  return projects.find((p) => {
    const titleSlug = getProjectSlug(p);
    const idSlug = p.id ? slugify(p.id) : '';
    return titleSlug === normalized || idSlug === normalized;
  });
}

export function getProjectPath(project: ProjectItem): string {
  return `/projects/${getProjectSlug(project)}`;
}
