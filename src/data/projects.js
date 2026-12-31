import { getProjectSlug } from '../utils/projectSlug';
import { formatExactDate, hasDayComponent } from '../utils/formatDate';
import pulsedocsCover from '../assets/images/pulsedocs_cover_1798042467959.jpg';
import pulsedocsDiagram from '../assets/images/pulsedocs_pipeline_diagram_1798042471404.jpg';
/**
 * Single source of truth for all project posts & case studies.
 * Add a new entry to PROJECTS_DATA below and it automatically appears
 * on the Home page (if featured: true), the Projects archive (/projects),
 * and its dedicated case-study route (/projects/<slug>).
 */
export const PROJECTS_DATA = [
    {
        id: 'pulsedocs-rag',
        slug: 'pulsedocs-rag-search',
        title: 'PulseDocs RAG Search',
        tagline: 'Semantic documentation search with grounded citations and live streaming answers.',
        shortDescription: 'Semantic documentation search engine with hybrid vector retrieval, grounded citations, and streaming answers built with Python and FastAPI.',
        date: '2026-02-14',
        displayDate: 'February 14, 2026',
        readingTime: '6 min read',
        featured: true,
        coverImage: pulsedocsCover,
        coverAlt: 'PulseDocs semantic search workspace showing ranked results and code preview',
        technologies: ['Python', 'FastAPI', 'React', 'TypeScript', 'PostgreSQL', 'LangChain'],
        role: 'Solo Developer',
        liveDemoUrl: 'https://pulsedocs-rag.vercel.app',
        githubUrl: 'https://github.com/harshna044/pulsedocs-rag',
        screenshots: [
            {
                src: pulsedocsCover,
                alt: 'PulseDocs semantic search workspace showing ranked results and code preview',
                caption: 'Ranked semantic matches paired with syntax-highlighted API examples.',
            },
            {
                src: pulsedocsDiagram,
                alt: 'Document ingestion and query encoding architecture diagram',
                caption: 'Ingestion and retrieval flow from raw files to ranked search chunks.',
            },
        ],
        sections: [
            {
                id: 'overview',
                title: 'Overview',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'PulseDocs indexes markdown docs, API specifications, and PDF handbooks into a searchable semantic workspace. Developers can query in plain English and receive concise, source-cited answers instead of clicking through dozens of nested pages.',
                    },
                    {
                        type: 'image',
                        src: pulsedocsDiagram,
                        alt: 'PulseDocs ingestion and semantic search retrieval pipeline diagram',
                        caption: 'End-to-end ingestion, chunking, embedding generation, and nearest-neighbor retrieval architecture.',
                    },
                ],
            },
            {
                id: 'problem',
                title: 'Problem',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'Keyword search falls apart when developers do not remember the exact endpoint name or terminology used in documentation. Standard Ctrl+F lookups return either zero results or hundreds of noisy matches without context.',
                    },
                    {
                        type: 'list',
                        items: [
                            'Exact-match queries miss conceptual phrasing such as "rotate expired tokens" vs. "JWT refresh flow".',
                            'Generic LLM chat wrappers frequently hallucinate flags or deprecated parameters.',
                            'Large PDF manuals are slow to parse on demand during an active debugging session.',
                        ],
                    },
                ],
            },
            {
                id: 'solution',
                title: 'Solution',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'I designed a two-stage ingestion and retrieval pipeline. During ingestion, documents are normalized, split into overlapping semantic chunks preserving heading hierarchy, embedded, and stored in PostgreSQL alongside source metadata.',
                    },
                    {
                        type: 'code',
                        language: 'python',
                        filename: 'retriever.py',
                        code: `async def search_chunks(query: str, top_k: int = 5) -> list[dict]:
    embedding = await embed_text(query)
    rows = await db.fetch(
        """
        SELECT id, source_path, heading, content,
               1 - (embedding <=> $1::vector) AS score
        FROM doc_chunks
        ORDER BY embedding <=> $1::vector
        LIMIT $2
        """,
        embedding,
        top_k,
    )
    return [dict(r) for r in rows if r["score"] >= 0.42]`,
                    },
                    {
                        type: 'paragraph',
                        text: 'At query time, the FastAPI backend filters out low-similarity chunks before streaming grounded answers over Server-Sent Events (SSE) with inline file references.',
                    },
                ],
            },
            {
                id: 'key-features',
                title: 'Key Features',
                blocks: [
                    {
                        type: 'list',
                        items: [
                            'Streaming Server-Sent Events (SSE) responses with live token rendering.',
                            'Section-aware markdown and PDF chunking that preserves code fences intact.',
                            'Inline source citations linking straight to the matched heading and file path.',
                            'Threshold filtering that gracefully declines questions outside the indexed corpus.',
                            'Keyboard-first search palette (Cmd/Ctrl + K) for instant navigation.',
                        ],
                    },
                ],
            },
            {
                id: 'challenges',
                title: 'Challenges',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'Early naive chunking sliced straight through multi-line code blocks, producing broken examples in retrieved answers. Switching to an AST-aware splitter that treats fenced code blocks as atomic units immediately improved answer readability and accuracy.',
                    },
                    {
                        type: 'paragraph',
                        text: 'Balancing retrieval recall against latency also required batching embeddings during ingestion and tuning the minimum cosine similarity cutoff on real developer queries.',
                    },
                ],
            },
            {
                id: 'what-i-learned',
                title: 'What I Learned',
                blocks: [
                    {
                        type: 'list',
                        items: [
                            'Chunking strategy matters more than prompt wording for retrieval quality.',
                            'Streaming responses dramatically improves perceived speed even when total generation time is unchanged.',
                            'Always evaluate RAG pipelines against a curated question set with known expected citations.',
                        ],
                    },
                ],
            },
        ],
    },
    {
        id: 'infinitium-society',
        slug: 'infinitium-society-website',
        title: 'Infinitium Society Website',
        tagline: 'Campus event portal with live fest itineraries, registrations, and QR check-in.',
        shortDescription: 'Responsive event management web portal for a college society featuring fest itineraries, registrations, and QR attendance tracking.',
        date: '2025-10-18',
        displayDate: 'October 18, 2025',
        readingTime: '5 min read',
        featured: true,
        coverImage: '/images/projects/infinitium.jpg',
        coverAlt: 'Infinitium Society Website portal showcase',
        technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'SQL'],
        role: 'Lead Frontend Developer',
        liveDemoUrl: 'https://infinitium-society.vercel.app',
        githubUrl: 'https://github.com/harshna044/infinitium-society',
        screenshots: [
            {
                src: '/images/projects/infinitium.jpg',
                alt: 'Infinitium Society Website portal showcase',
                caption: 'Landing portal highlighting upcoming events and society initiatives.',
            },
        ],
        sections: [
            {
                id: 'overview',
                title: 'Overview',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'Built as the digital home for the Infinitium academic society, this web platform centralizes fest schedules, speaker announcements, registration links, and event-day check-in for students across campus.',
                    },
                    {
                        type: 'paragraph',
                        text: 'Replacing scattered spreadsheets and social media PDFs with a single fast, mobile-first site cut down repetitive participant inquiries and simplified coordination for the organizing committee.',
                    },
                ],
            },
            {
                id: 'problem',
                title: 'Problem',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'During previous fests, attendees had to dig through WhatsApp groups for timing changes, room locations, and registration forms. On event day, manual paper attendance sheets created long queues at auditorium doors.',
                    },
                ],
            },
            {
                id: 'solution',
                title: 'Solution',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'We built a single-page React portal organized around live schedules, dedicated event detail views, and a lightweight QR check-in scanner that records attendance instantaneously on mobile browsers.',
                    },
                    {
                        type: 'code',
                        language: 'typescript',
                        filename: 'useCheckIn.ts',
                        code: `export async function markAttendance(ticketId: string, eventId: string) {
  const res = await fetch('/api/attendance/scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticketId: ticketId.trim(), eventId }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Invalid or duplicate ticket');
  }

  return res.json() as Promise<{ attendee: string; checkedInAt: string }>;
}`,
                    },
                ],
            },
            {
                id: 'key-features',
                title: 'Key Features',
                blocks: [
                    {
                        type: 'list',
                        items: [
                            'Mobile-first schedule timeline with venue details and one-tap registration.',
                            'Browser-based QR scanner check-in with duplicate-scan prevention.',
                            'Responsive navigation and accessible contrast for outdoor phone usage.',
                            'Modular data structure allowing committee members to update event cards quickly.',
                        ],
                    },
                ],
            },
            {
                id: 'challenges',
                title: 'Challenges',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'Campus Wi-Fi degrades sharply when hundreds of students arrive at the same hall. Adding optimistic UI feedback, clear retry states, and compact image sizing kept the check-in flow usable even on spotty mobile networks.',
                    },
                ],
            },
            {
                id: 'what-i-learned',
                title: 'What I Learned',
                blocks: [
                    {
                        type: 'list',
                        items: [
                            'Real users on mid-range phones reveal layout and bandwidth issues invisible on desktop monitors.',
                            'Clear duplicate-entry handling saves organizers hours of cleanup after an event.',
                            'Designing reusable component templates keeps fast-moving student teams aligned.',
                        ],
                    },
                ],
            },
        ],
    },
    {
        id: 'web-code-editor',
        slug: 'web-code-editor',
        title: 'Web Code Editor',
        tagline: 'Zero-setup browser playground for HTML, CSS, and JavaScript with sandboxed live preview.',
        shortDescription: 'Interactive browser-based HTML, CSS, and JavaScript playground with multi-tab editing and isolated iframe live preview.',
        date: '2025-09-05',
        displayDate: 'September 5, 2025',
        readingTime: '4 min read',
        featured: true,
        coverImage: '/images/projects/web_code_editor.jpg',
        coverAlt: 'Browser-based Web Code Editor interface with live preview pane',
        technologies: ['JavaScript', 'HTML', 'CSS', 'React', 'TypeScript'],
        role: 'Frontend Intern · Edunet Foundation',
        liveDemoUrl: 'https://harshna044.github.io/web-code-editor',
        githubUrl: 'https://github.com/harshna044/web-code-editor',
        screenshots: [
            {
                src: '/images/projects/web_code_editor.jpg',
                alt: 'Browser-based Web Code Editor interface with live preview pane',
                caption: 'Tabbed editor layout paired with real-time sandboxed iframe output.',
            },
        ],
        sections: [
            {
                id: 'overview',
                title: 'Overview',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'Created during my frontend web development internship at Edunet Foundation (AICTE), Web Code Editor lets learners write HTML, CSS, and JavaScript directly in the browser and see live rendered output immediately.',
                    },
                ],
            },
            {
                id: 'problem',
                title: 'Problem',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'Students learning core web fundamentals often spend more time configuring local folders, live servers, and extensions than actually writing markup and scripts. Existing heavy online IDEs also feel cluttered on smaller laptop screens.',
                    },
                ],
            },
            {
                id: 'solution',
                title: 'Solution',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'I built a zero-setup tabbed editor that debounces keystrokes, composes a self-contained HTML document string, and injects it into a sandboxed iframe using srcDoc so user scripts cannot interfere with the host application.',
                    },
                    {
                        type: 'code',
                        language: 'javascript',
                        filename: 'buildPreviewDoc.js',
                        code: `export function buildPreviewDoc({ html, css, js }) {
  return \`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <style>\${css}</style>
  </head>
  <body>
    \${html}
    <script>
      try {
        \${js}
      } catch (err) {
        console.error(err);
      }
    <\\/script>
  </body>
</html>\`;
}`,
                    },
                ],
            },
            {
                id: 'key-features',
                title: 'Key Features',
                blocks: [
                    {
                        type: 'list',
                        items: [
                            'Dedicated HTML, CSS, and JavaScript tabs with crisp monospace typography.',
                            'Debounced real-time preview inside an isolated sandboxed iframe.',
                            'Responsive split view that adapts cleanly from desktop monitors to tablets.',
                            'One-click reset and instant starter snippet loading for practice sessions.',
                        ],
                    },
                ],
            },
            {
                id: 'challenges',
                title: 'Challenges',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'Running incomplete JavaScript on every single keystroke flooded the browser console with syntax errors. Adding a 300ms debounce timer and wrapping user code inside a try/catch block eliminated flicker and kept typing responsive.',
                    },
                ],
            },
            {
                id: 'what-i-learned',
                title: 'What I Learned',
                blocks: [
                    {
                        type: 'list',
                        items: [
                            'Iframe sandboxing rules are essential whenever executing untrusted client-side code.',
                            'Debouncing preview updates yields a noticeably smoother typing experience.',
                            'Minimal UI chrome helps beginners focus directly on code and visual output.',
                        ],
                    },
                ],
            },
        ],
    },
    {
        id: 'last-minute-life-saver',
        slug: 'last-minute-life-saver',
        title: 'The Last-Minute Life Saver',
        tagline: 'Deadline-aware task planner that converts backlogs into focused daily sprints.',
        shortDescription: 'AI-powered productivity companion that prioritizes deadlines, breaks large goals into focused sprints, and builds realistic daily plans.',
        date: '2025-06-12',
        displayDate: 'June 12, 2025',
        readingTime: '4 min read',
        featured: false,
        coverImage: '/images/projects/last_minute_saver.jpg',
        coverAlt: 'The Last-Minute Life Saver productivity planner preview',
        technologies: ['Python', 'Streamlit', 'LangChain', 'REST API'],
        role: 'Solo Developer',
        liveDemoUrl: 'https://last-minute-lifesaver.streamlit.app',
        githubUrl: 'https://github.com/harshna044/last-minute-life-saver',
        screenshots: [
            {
                src: '/images/projects/last_minute_saver.jpg',
                alt: 'The Last-Minute Life Saver productivity planner preview',
                caption: 'Guided prioritization view breaking deadlines into realistic time blocks.',
            },
        ],
        sections: [
            {
                id: 'overview',
                title: 'Overview',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'The Last-Minute Life Saver turns an overwhelming list of assignments, exams, and chores into a calm, time-boxed schedule. Users enter tasks alongside urgency and estimated effort, and the planner generates a realistic action sequence.',
                    },
                ],
            },
            {
                id: 'problem',
                title: 'Problem',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'Traditional to-do lists treat a 10-minute email and a 6-hour project deliverable identically. When deadlines pile up, students spend valuable time deciding what to start instead of executing the highest-leverage task.',
                    },
                ],
            },
            {
                id: 'solution',
                title: 'Solution',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'I combined a deterministic deadline-scoring rubric with structured prompt templates so urgent high-impact items always surface first, while keeping time blocks realistic with built-in buffer breaks.',
                    },
                    {
                        type: 'code',
                        language: 'python',
                        filename: 'priority.py',
                        code: `def rank_tasks(tasks: list[dict]) -> list[dict]:
    def score(task: dict) -> float:
        hours_left = max(task["hours_until_due"], 1.0)
        effort = max(task["estimated_hours"], 0.25)
        impact = task.get("impact_weight", 1.0)
        return (impact * effort) / (hours_left ** 0.8)

    return sorted(tasks, key=score, reverse=True)`,
                    },
                ],
            },
            {
                id: 'key-features',
                title: 'Key Features',
                blocks: [
                    {
                        type: 'list',
                        items: [
                            'Automatic priority ranking driven by deadline proximity and effort estimate.',
                            'AI-assisted breakdown of large assignments into actionable 30-minute chunks.',
                            'Contextual time-block schedule with built-in recovery breaks.',
                            'Fast Streamlit interface designed for quick daily check-ins.',
                        ],
                    },
                ],
            },
            {
                id: 'challenges',
                title: 'Challenges',
                blocks: [
                    {
                        type: 'paragraph',
                        text: 'Free-form LLM outputs occasionally produced overlapping time slots or ignored total available hours in a day. Validating generated schedules through strict Python schema checks ensured every plan stayed physically achievable.',
                    },
                ],
            },
            {
                id: 'what-i-learned',
                title: 'What I Learned',
                blocks: [
                    {
                        type: 'list',
                        items: [
                            'Hybrid workflows (deterministic math + structured AI output) outperform pure prompting.',
                            'Schema validation turns unreliable model text into dependable application state.',
                            'Shipping an end-to-end prototype quickly brings the sharpest feedback on usability.',
                        ],
                    },
                ],
            },
        ],
    },
];
export function getProjectBySlug(slug, allProjects = PROJECTS_DATA) {
    const clean = decodeURIComponent(slug).toLowerCase().trim();
    return allProjects.find((p) => p.slug.toLowerCase() === clean || p.id.toLowerCase() === clean);
}
/**
 * Converts an Admin CMS ProjectItem into a ProjectPost while preserving
 * rich post content from PROJECTS_DATA when slugs or IDs match.
 */
export function convertCmsProjectToPost(item) {
    const slug = (item.slug || '').trim() || getProjectSlug(item);
    const existing = PROJECTS_DATA.find((p) => p.slug === slug || p.id === item.id);
    const gallery = [
        ...(item.thumbnailUrl?.trim() ? [item.thumbnailUrl.trim()] : []),
        ...(Array.isArray(item.images) ? item.images.map((i) => i?.trim()).filter(Boolean) : []),
    ];
    const uniqueGallery = Array.from(new Set(gallery));
    if (existing) {
        const dateCandidates = [
            item.date,
            item.endDate,
            item.startDate,
            item.displayDate,
            existing.date,
            existing.displayDate,
        ].map((v) => String(v || '').trim()).filter(Boolean);
        const exactDate = dateCandidates.find((c) => hasDayComponent(c));
        const resolvedDisplayDate = formatExactDate(exactDate || dateCandidates[0] || '');
        const resolvedDate = item.date || item.endDate || item.startDate || existing.date || resolvedDisplayDate;
        return {
            ...existing,
            slug: (item.slug || '').trim() || existing.slug,
            title: item.title || existing.title,
            tagline: item.tagline !== undefined ? item.tagline : existing.tagline,
            shortDescription: item.shortDescription || existing.shortDescription,
            displayDate: resolvedDisplayDate,
            date: resolvedDate,
            readingTime: item.readingTime || existing.readingTime,
            featured: item.featured !== undefined ? Boolean(item.featured) : existing.featured,
            coverImage: item.thumbnailUrl !== undefined ? item.thumbnailUrl : existing.coverImage,
            coverAlt: item.coverAlt || existing.coverAlt,
            liveDemoUrl: item.demoUrl !== undefined ? item.demoUrl : existing.liveDemoUrl,
            githubUrl: item.githubUrl !== undefined ? item.githubUrl : existing.githubUrl,
            technologies: item.technologies?.length ? item.technologies : existing.technologies,
            role: item.role || item.teamInfo || existing.role,
            screenshots: (() => {
                if (Array.isArray(item.screenshots)) {
                    return item.screenshots.filter((s) => s && String(s.src || '').trim());
                }
                const coverSrc = String(item.thumbnailUrl || '').trim();
                return (Array.isArray(item.images) ? item.images : [])
                    .map((i) => String(i || '').trim())
                    .filter((src) => src && src !== coverSrc)
                    .map((src, idx) => ({
                    src,
                    alt: `${item.title || existing.title} screenshot ${idx + 1}`,
                }));
            })(),
            sections: Array.isArray(item.sections) && item.sections.length > 0
                ? item.sections
                : existing.sections,
            readme: item.readme || '',
        };
    }
    const cmsDateCandidates = [item.date, item.endDate, item.startDate, item.displayDate]
        .map((v) => String(v || '').trim())
        .filter(Boolean);
    const exactCmsDate = cmsDateCandidates.find((c) => hasDayComponent(c));
    const dateLabel = formatExactDate(exactCmsDate || cmsDateCandidates[0] || '');
    const overviewText = item.detailedDescription || item.shortDescription || '';
    const fallbackSections = [];
    if (overviewText) {
        fallbackSections.push({
            id: 'overview',
            title: 'Overview',
            blocks: [{ type: 'paragraph', text: overviewText }],
        });
    }
    if (item.features?.length) {
        fallbackSections.push({
            id: 'key-features',
            title: 'Key Features',
            blocks: [{ type: 'list', items: item.features }],
        });
    }
    return {
        id: item.id || slug,
        slug,
        title: item.title,
        tagline: item.tagline || item.shortDescription || item.category || 'Engineering case study.',
        shortDescription: item.shortDescription || overviewText.slice(0, 140),
        date: item.date || item.endDate || item.startDate || dateLabel,
        displayDate: dateLabel,
        readingTime: item.readingTime || '3 min read',
        featured: Boolean(item.featured),
        coverImage: item.thumbnailUrl || uniqueGallery[0] || '',
        coverAlt: item.coverAlt || `${item.title} cover preview`,
        technologies: item.technologies || [],
        role: item.role || item.teamInfo || item.category || 'Developer',
        liveDemoUrl: item.demoUrl,
        githubUrl: item.githubUrl,
        screenshots: (() => {
            if (Array.isArray(item.screenshots)) {
                return item.screenshots.filter((s) => s && String(s.src || '').trim());
            }
            const coverSrc = String(item.thumbnailUrl || '').trim();
            return (Array.isArray(item.images) ? item.images : [])
                .map((i) => String(i || '').trim())
                .filter((src) => src && src !== coverSrc)
                .map((src, idx) => ({
                src,
                alt: `${item.title} screenshot ${idx + 1}`,
            }));
        })(),
        sections: Array.isArray(item.sections) && item.sections.length > 0
            ? item.sections
            : fallbackSections,
        readme: item.readme || '',
    };
}
export function getAllProjectPosts(cmsProjects) {
    if (!cmsProjects || cmsProjects.length === 0)
        return [];
    const seen = new Set();
    const posts = [];
    for (const item of cmsProjects) {
        const converted = convertCmsProjectToPost(item);
        if (!seen.has(converted.slug)) {
            posts.push(converted);
            seen.add(converted.slug);
        }
    }
    return posts;
}
