import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { ZoomIn } from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import {
    isBadgeImageUrl,
    resolveGitHubRelativeUrl,
    slugifyHeading,
    stripMarkdownFormatting,
} from '../../utils/readme';

const SANITIZE_SCHEMA = {
    ...defaultSchema,
    tagNames: [
        ...(defaultSchema.tagNames || []),
        'details',
        'summary',
        'center',
    ],
    attributes: {
        ...defaultSchema.attributes,
        '*': ['className', 'align', 'id'],
        img: ['src', 'alt', 'title', 'width', 'height'],
        a: ['href', 'title', 'target', 'rel'],
        details: ['open'],
        code: ['className'],
        input: ['type', 'checked', 'disabled'],
    },
};

function extractNodeText(node) {
    if (!node)
        return '';
    if (typeof node === 'string' || typeof node === 'number')
        return String(node);
    if (Array.isArray(node))
        return node.map(extractNodeText).join('');
    if (node.props?.children)
        return extractNodeText(node.props.children);
    return '';
}

function isBadgeElement(child) {
    if (!child || typeof child !== 'object')
        return false;
    if (child.type === 'img' || child.props?.node?.tagName === 'img') {
        const src = child.props?.src || child.props?.node?.properties?.src || '';
        return isBadgeImageUrl(src);
    }
    if (child.type === 'a' || child.props?.node?.tagName === 'a') {
        const inner = React.Children.toArray(child.props?.children).filter((c) => !(typeof c === 'string' && !c.trim()));
        return inner.length === 1 && isBadgeElement(inner[0]);
    }
    return false;
}

export const ReadmeContent = ({
    markdown = '',
    repoMeta = null,
    onOpenImage = null,
}) => {
    const components = useMemo(() => {
        const usedIds = new Map();
        const nextHeadingId = (children) => {
            const text = stripMarkdownFormatting(extractNodeText(children));
            const base = slugifyHeading(text);
            const count = usedIds.get(base) || 0;
            usedIds.set(base, count + 1);
            return count === 0 ? base : `${base}-${count + 1}`;
        };

        return {
            h1: ({ children }) => (
                <h2
                    id={nextHeadingId(children)}
                    className="scroll-mt-24 font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8] pb-2 pt-2 border-b border-zinc-200/80 dark:border-zinc-800/80 first:pt-0"
                >
                    {children}
                </h2>
            ),
            h2: ({ children }) => (
                <h2
                    id={nextHeadingId(children)}
                    className="scroll-mt-24 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8] pt-6 pb-2 border-b border-zinc-200/80 dark:border-zinc-800/80 first:pt-0"
                >
                    {children}
                </h2>
            ),
            h3: ({ children }) => (
                <h3
                    id={nextHeadingId(children)}
                    className="scroll-mt-24 font-display text-lg sm:text-xl font-semibold tracking-tight text-[#101218] dark:text-[#F4F5F8] pt-4"
                >
                    {children}
                </h3>
            ),
            h4: ({ children }) => (
                <h4 className="font-display text-base font-semibold text-[#101218] dark:text-[#F4F5F8] pt-3">
                    {children}
                </h4>
            ),
            p: ({ children, node }) => {
                const rawChildren = React.Children.toArray(children).filter((c) => !(typeof c === 'string' && !c.trim()));
                const allBadges = rawChildren.length > 0 && rawChildren.every((c) => {
                    if (isBadgeElement(c))
                        return true;
                    // Also handle raw hast children inside <p align="...">
                    if (typeof c === 'string')
                        return false;
                    return false;
                });
                const hastChildren = (node?.children || []).filter((c) => !(c.type === 'text' && !c.value?.trim()));
                const isBadgeParagraph = allBadges || (hastChildren.length > 0 && hastChildren.every((c) => {
                    if (c.tagName === 'img')
                        return isBadgeImageUrl(c.properties?.src || '');
                    if (c.tagName === 'a' && Array.isArray(c.children)) {
                        const inner = c.children.filter((k) => !(k.type === 'text' && !k.value?.trim()));
                        return inner.length === 1 && inner[0].tagName === 'img' && isBadgeImageUrl(inner[0].properties?.src || '');
                    }
                    return false;
                }));

                const align = node?.properties?.align;
                const alignClass = align === 'center' ? 'justify-center text-center' : align === 'right' ? 'justify-end text-right' : '';

                if (isBadgeParagraph) {
                    return (
                        <div className={`flex flex-wrap items-center gap-2 my-3 ${alignClass}`}>
                            {children}
                        </div>
                    );
                }

                return (
                    <p className={`text-[15.5px] sm:text-[16px] leading-[1.8] text-zinc-700 dark:text-zinc-300 ${align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : ''}`}>
                        {children}
                    </p>
                );
            },
            div: ({ children, node }) => {
                const align = node?.properties?.align;
                const hastChildren = (node?.children || []).filter((c) => !(c.type === 'text' && !c.value?.trim()));
                const isBadgeRow = hastChildren.length > 0 && hastChildren.every((c) => {
                    if (c.tagName === 'img')
                        return isBadgeImageUrl(c.properties?.src || '');
                    if (c.tagName === 'a' && Array.isArray(c.children)) {
                        const inner = c.children.filter((k) => !(k.type === 'text' && !k.value?.trim()));
                        return inner.length === 1 && inner[0].tagName === 'img' && isBadgeImageUrl(inner[0].properties?.src || '');
                    }
                    return false;
                });
                const alignClass = align === 'center' ? 'text-center justify-center' : align === 'right' ? 'text-right justify-end' : '';
                if (isBadgeRow) {
                    return <div className={`flex flex-wrap items-center gap-2 my-3 ${alignClass}`}>{children}</div>;
                }
                return <div className={`space-y-3 ${align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : ''}`}>{children}</div>;
            },
            a: ({ href, children, node }) => {
                const resolvedHref = resolveGitHubRelativeUrl(href, repoMeta, 'link');
                const isAnchor = String(resolvedHref || '').startsWith('#');
                const hastChildren = (node?.children || []).filter((c) => !(c.type === 'text' && !c.value?.trim()));
                const wrapsImage = hastChildren.length === 1 && hastChildren[0].tagName === 'img';
                return (
                    <a
                        href={resolvedHref}
                        target={isAnchor ? undefined : '_blank'}
                        rel={isAnchor ? undefined : 'noopener noreferrer'}
                        className={wrapsImage
                            ? 'inline-flex items-center hover:opacity-85 transition-opacity'
                            : 'text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 break-words'}
                    >
                        {children}
                    </a>
                );
            },
            img: ({ src, alt, title }) => {
                const resolvedSrc = resolveGitHubRelativeUrl(src, repoMeta, 'image');
                if (!resolvedSrc)
                    return null;
                if (isBadgeImageUrl(resolvedSrc)) {
                    return (
                        <img
                            src={resolvedSrc}
                            alt={alt || 'badge'}
                            title={title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="inline-block h-5 w-auto max-w-full align-middle rounded-[3px]"
                        />
                    );
                }
                if (onOpenImage) {
                    return (
                        <span className="block my-4">
                            <button
                                type="button"
                                onClick={() => onOpenImage(resolvedSrc)}
                                aria-label={`Enlarge image: ${alt || 'README image'}`}
                                className="group relative inline-block max-w-full rounded-xl overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-zinc-100 dark:bg-[#141722] cursor-pointer text-left"
                            >
                                <img
                                    src={resolvedSrc}
                                    alt={alt || 'Project image'}
                                    title={title}
                                    referrerPolicy="no-referrer"
                                    loading="lazy"
                                    className="block max-w-full h-auto"
                                />
                                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-950/75 backdrop-blur-sm text-white font-mono text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ZoomIn className="w-3 h-3" aria-hidden="true" />
                                    <span>Zoom</span>
                                </span>
                            </button>
                        </span>
                    );
                }
                return (
                    <img
                        src={resolvedSrc}
                        alt={alt || 'Project image'}
                        title={title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="block max-w-full h-auto my-4 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90"
                    />
                );
            },
            ul: ({ children, className }) => {
                const isTask = String(className || '').includes('contains-task-list');
                return (
                    <ul className={`${isTask ? 'list-none pl-1' : 'list-disc pl-5'} space-y-1.5 text-[15.5px] sm:text-[16px] leading-[1.75] text-zinc-700 dark:text-zinc-300 marker:text-zinc-400 dark:marker:text-zinc-500`}>
                        {children}
                    </ul>
                );
            },
            ol: ({ children }) => (
                <ol className="list-decimal pl-5 space-y-1.5 text-[15.5px] sm:text-[16px] leading-[1.75] text-zinc-700 dark:text-zinc-300 marker:font-mono marker:text-zinc-500 dark:marker:text-zinc-400">
                    {children}
                </ol>
            ),
            li: ({ children, className }) => {
                const isTask = String(className || '').includes('task-list-item');
                return (
                    <li className={isTask ? 'flex items-start gap-2' : ''}>
                        {children}
                    </li>
                );
            },
            input: ({ type, checked }) => {
                if (type === 'checkbox') {
                    return (
                        <input
                            type="checkbox"
                            checked={Boolean(checked)}
                            readOnly
                            className="mt-1.5 h-3.5 w-3.5 rounded accent-blue-600 shrink-0"
                        />
                    );
                }
                return null;
            },
            blockquote: ({ children }) => (
                <blockquote className="my-4 pl-4 border-l-3 border-blue-500/70 dark:border-blue-400/70 text-zinc-600 dark:text-zinc-400 space-y-2 italic">
                    {children}
                </blockquote>
            ),
            hr: () => (
                <hr className="my-6 border-zinc-200/80 dark:border-zinc-800/80" />
            ),
            table: ({ children }) => (
                <div className="my-5 overflow-x-auto rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#101219]">
                    <table className="w-full text-left border-collapse text-sm">
                        {children}
                    </table>
                </div>
            ),
            thead: ({ children }) => (
                <thead className="bg-zinc-50 dark:bg-[#141722] border-b border-zinc-200/90 dark:border-zinc-800/90 text-xs font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                    {children}
                </thead>
            ),
            tbody: ({ children }) => (
                <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
                    {children}
                </tbody>
            ),
            tr: ({ children }) => (
                <tr className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors">
                    {children}
                </tr>
            ),
            th: ({ children }) => (
                <th className="px-4 py-2.5 font-semibold whitespace-nowrap">
                    {children}
                </th>
            ),
            td: ({ children }) => (
                <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300 align-top">
                    {children}
                </td>
            ),
            pre: ({ children }) => {
                const child = React.Children.toArray(children)[0];
                if (child && typeof child === 'object' && child.props) {
                    const cls = String(child.props.className || '');
                    const langMatch = cls.match(/language-([\w+-]+)/);
                    const lang = langMatch ? langMatch[1] : 'text';
                    const rawCode = extractNodeText(child.props.children).replace(/\n$/, '');
                    return (
                        <div className="my-4">
                            <CodeBlock code={rawCode} language={lang} />
                        </div>
                    );
                }
                return <pre className="my-4 overflow-x-auto rounded-xl bg-zinc-900 text-zinc-100 p-4 text-xs font-mono">{children}</pre>;
            },
            code: ({ className, children }) => {
                const isBlock = /language-/.test(String(className || ''));
                if (isBlock) {
                    return <code className={className}>{children}</code>;
                }
                return (
                    <code className="px-1.5 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800/90 text-[#101218] dark:text-zinc-100 font-mono text-[0.875em] break-words">
                        {children}
                    </code>
                );
            },
            details: ({ children }) => (
                <details className="my-3 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#101219] px-4 py-3 text-zinc-700 dark:text-zinc-300">
                    {children}
                </details>
            ),
            summary: ({ children }) => (
                <summary className="font-medium text-[#101218] dark:text-[#F4F5F8] cursor-pointer select-none">
                    {children}
                </summary>
            ),
        };
    }, [repoMeta, onOpenImage]);

    if (!markdown || !String(markdown).trim()) {
        return null;
    }

    return (
        <div className="space-y-4">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw, [rehypeSanitize, SANITIZE_SCHEMA]]}
                components={components}
            >
                {markdown}
            </ReactMarkdown>
        </div>
    );
};
