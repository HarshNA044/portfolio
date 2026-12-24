// Client-side resume parser used as a fallback when the Express API backend is unavailable (e.g. static hosting)

const KNOWN_SKILLS = [
    ['JavaScript', 'Web Development'],
    ['TypeScript', 'Web Development'],
    ['React', 'Web Development'],
    ['Next.js', 'Web Development'],
    ['Vue', 'Web Development'],
    ['Angular', 'Web Development'],
    ['Node.js', 'Web Development'],
    ['Express', 'Web Development'],
    ['HTML', 'Web Development'],
    ['CSS', 'Web Development'],
    ['Tailwind CSS', 'Web Development'],
    ['Tailwind', 'Web Development'],
    ['Bootstrap', 'Web Development'],
    ['GraphQL', 'Web Development'],
    ['REST API', 'Web Development'],
    ['Vite', 'Web Development'],
    ['Redux', 'Web Development'],
    ['Framer Motion', 'Web Development'],
    ['Python', 'Programming Languages'],
    ['Java', 'Programming Languages'],
    ['C++', 'Programming Languages'],
    ['C#', 'Programming Languages'],
    ['Go', 'Programming Languages'],
    ['Golang', 'Programming Languages'],
    ['Rust', 'Programming Languages'],
    ['PHP', 'Programming Languages'],
    ['Ruby', 'Programming Languages'],
    ['Kotlin', 'Programming Languages'],
    ['Swift', 'Programming Languages'],
    ['Dart', 'Programming Languages'],
    ['SQL', 'Databases'],
    ['PostgreSQL', 'Databases'],
    ['MySQL', 'Databases'],
    ['SQLite', 'Databases'],
    ['MongoDB', 'Databases'],
    ['Firebase', 'Databases'],
    ['Firestore', 'Databases'],
    ['Supabase', 'Databases'],
    ['Redis', 'Databases'],
    ['Prisma', 'Databases'],
    ['Drizzle', 'Databases'],
    ['Docker', 'Cloud & DevOps'],
    ['Kubernetes', 'Cloud & DevOps'],
    ['AWS', 'Cloud & DevOps'],
    ['GCP', 'Cloud & DevOps'],
    ['Google Cloud', 'Cloud & DevOps'],
    ['Azure', 'Cloud & DevOps'],
    ['Vercel', 'Cloud & DevOps'],
    ['Netlify', 'Cloud & DevOps'],
    ['CI/CD', 'Cloud & DevOps'],
    ['GitHub Actions', 'Cloud & DevOps'],
    ['Git', 'Developer Tools'],
    ['GitHub', 'Developer Tools'],
    ['VS Code', 'Developer Tools'],
    ['Postman', 'Developer Tools'],
    ['Figma', 'Developer Tools'],
    ['Linux', 'Core CS & Systems'],
    ['Data Structures', 'Core CS & Systems'],
    ['Algorithms', 'Core CS & Systems'],
    ['Operating Systems', 'Core CS & Systems'],
    ['Computer Networks', 'Core CS & Systems'],
    ['OOP', 'Core CS & Systems'],
    ['DBMS', 'Core CS & Systems'],
    ['TensorFlow', 'AI / Machine Learning'],
    ['PyTorch', 'AI / Machine Learning'],
    ['Scikit-learn', 'AI / Machine Learning'],
    ['Machine Learning', 'AI / Machine Learning'],
    ['Deep Learning', 'AI / Machine Learning'],
    ['NLP', 'AI / Machine Learning'],
    ['OpenAI', 'AI / Machine Learning'],
    ['Gemini', 'AI / Machine Learning'],
    ['LangChain', 'AI / Machine Learning'],
    ['Pandas', 'AI / Machine Learning'],
    ['NumPy', 'AI / Machine Learning'],
    ['Flutter', 'Web Development'],
    ['React Native', 'Web Development'],
    ['FastAPI', 'Web Development'],
    ['Django', 'Web Development'],
    ['Flask', 'Web Development'],
    ['Spring Boot', 'Web Development'],
];

const SECTION_HEADERS = {
    summary: /^(summary|profile|objective|about(\s+me)?|professional\s+summary|career\s+objective)$/i,
    education: /^(education|academic(\s+background)?|academics|qualifications)$/i,
    experience: /^(experience|work\s+experience|employment|internships?(\s*&\s*work\s+experience)?|professional\s+experience)$/i,
    projects: /^(projects?|personal\s+projects?|academic\s+projects?|selected\s+projects?|key\s+projects?|software\s+projects?)$/i,
    skills: /^(skills|technical\s+skills|tech\s+stack|technologies|competencies|tools(\s*&\s*technologies)?)$/i,
    certifications: /^(certifications?|certificates?|licenses?(\s*&\s*certifications?)?)$/i,
    achievements: /^(achievements?|academic\s+awards?(\s*&\s*achievements?)?|honors?(\s*&\s*awards?)?|awards?(\s*&\s*achievements?)?|accomplishments?|extra[\s-]?curricular(\s+activities)?(\s*&\s*achievements?)?)$/i,
    leadership: /^(positions?\s+of\s+responsibility|leadership(\s*&\s*roles?)?|volunteer(ing)?|roles?(\s*&\s*responsibilities)?)$/i,
    hackathons: /^(hackathons?|competitions?)$/i,
};

function detectSectionHeader(line) {
    const clean = line.replace(/[:\-–—_]+$/g, '').trim();
    if (!clean || clean.length > 52)
        return null;
    for (const [key, pattern] of Object.entries(SECTION_HEADERS)) {
        if (pattern.test(clean))
            return key;
    }
    return null;
}

function splitSections(rawText) {
    const lines = rawText
        .replace(/\r/g, '\n')
        .split('\n')
        .map((l) => l.replace(/\s+/g, ' ').trim())
        .filter(Boolean);

    const sections = { header: [] };
    let current = 'header';
    for (const line of lines) {
        const matched = detectSectionHeader(line);
        if (matched) {
            current = matched;
            if (!sections[current])
                sections[current] = [];
            continue;
        }
        if (!sections[current])
            sections[current] = [];
        sections[current].push(line);
    }
    return { lines, sections };
}

function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractSkills(fullText, skillLines = []) {
    const searchPool = skillLines.length > 0 ? `${skillLines.join('\n')}\n${fullText}` : fullText;
    const seen = new Set();
    const skills = [];
    for (const [name, category] of KNOWN_SKILLS) {
        const lower = name.toLowerCase();
        if (seen.has(lower))
            continue;
        const escaped = escapeRegExp(name);
        const startBoundary = /^[A-Za-z0-9]/.test(name) ? '\\b' : '(?<=^|\\s|[,;|/])';
        const endBoundary = /[A-Za-z0-9]$/.test(name) ? '\\b' : '(?=$|\\s|[,;|/])';
        const regex = new RegExp(`${startBoundary}${escaped}${endBoundary}`, 'i');
        if (regex.test(searchPool)) {
            seen.add(lower);
            skills.push({
                name,
                category,
                proficiency: 'Proficient',
            });
        }
    }
    return skills;
}

function extractEducation(eduLines = []) {
    if (eduLines.length === 0)
        return [];
    const entries = [];
    const degreeRegex = /(Bachelor|Master|B\.?Tech|M\.?Tech|B\.?E\.?|M\.?E\.?|B\.?S\.?|M\.?S\.?|B\.?Sc|M\.?Sc|B\.?C\.?A|M\.?C\.?A|Diploma|Ph\.?D|Associate)/i;
    const yearRangeRegex = /\b(19|20)\d{2}\b(?:\s*[-–—to]+\s*((19|20)\d{2}|present|current|expected))?/i;
    const gpaRegex = /(?:CGPA|GPA|Grade|Percentage)[:\s]*([\d.]+\s*(?:\/\s*[\d.]+|%)?)/i;

    let current = null;
    for (const line of eduLines) {
        const hasDegree = degreeRegex.test(line);
        const isNewInstitution = /(university|college|institute|school|academy)/i.test(line) && (!current || current.institution);
        if (hasDegree || isNewInstitution) {
            if (current && (current.institution || current.degree)) {
                entries.push(current);
            }
            const yearMatch = line.match(yearRangeRegex);
            const gpaMatch = line.match(gpaRegex);
            current = {
                institution: isNewInstitution ? line.replace(yearRangeRegex, '').replace(/[|,•]+$/, '').trim() : '',
                degree: hasDegree ? line.replace(yearRangeRegex, '').trim() : '',
                fieldOfStudy: '',
                startYear: yearMatch ? yearMatch[0].match(/\b(19|20)\d{2}\b/)?.[0] || '' : '',
                endYear: yearMatch ? (yearMatch[2] || '') : '',
                grade: gpaMatch ? gpaMatch[1].trim() : '',
                location: '',
                relevantCoursework: [],
            };
        }
        else if (current) {
            if (!current.institution && /(university|college|institute|school|academy)/i.test(line)) {
                current.institution = line.replace(yearRangeRegex, '').trim();
            }
            if (!current.grade) {
                const gpaMatch = line.match(gpaRegex);
                if (gpaMatch)
                    current.grade = gpaMatch[1].trim();
            }
            if (!current.startYear) {
                const yearMatch = line.match(yearRangeRegex);
                if (yearMatch) {
                    current.startYear = yearMatch[0].match(/\b(19|20)\d{2}\b/)?.[0] || '';
                    current.endYear = yearMatch[2] || '';
                }
            }
            if (/coursework|courses/i.test(line)) {
                const afterColon = line.split(/:/)[1] || '';
                current.relevantCoursework = afterColon
                    .split(/[,;|]/)
                    .map((s) => s.trim())
                    .filter(Boolean);
            }
        }
    }
    if (current && (current.institution || current.degree)) {
        entries.push(current);
    }
    return entries.map((e) => ({
        ...e,
        institution: e.institution || 'University / College',
        degree: e.degree || 'Degree',
        fieldOfStudy: e.fieldOfStudy || 'Computer Science',
    }));
}

function slugifyProject(val) {
    return String(val || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function stripLinkLabels(str) {
    return String(str || '')
        .replace(/\b(?:GitHub|Live\s*Demo|Demo|Source(?:\s*Code)?|Repository|Repo|View\s*Project|Live\s*Link)\b/gi, '')
        .replace(/[|•]+\s*[|•]+/g, '|')
        .replace(/^[|•,\s]+|[|•,\s]+$/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function isOnlyLinkLabels(str) {
    return stripLinkLabels(str).length === 0;
}

function extractProjects(projLines = [], pdfLinks = []) {
    if (projLines.length === 0)
        return [];
    const projects = [];
    let current = null;
    const urlRegex = /https?:\/\/[^\s,)]+/gi;
    // Collect project-relevant hyperlinks (ignore profile github/linkedin links)
    const usableLinks = pdfLinks.filter((u) => {
        if (/linkedin\.com/i.test(u) || /^mailto:/i.test(u))
            return false;
        if (/^https?:\/\/(www\.)?github\.com\/[^/]+\/?$/i.test(u))
            return false;
        return true;
    });
    const repoLinks = usableLinks.filter((u) => /github\.com\/[^/]+\/[^/]+/i.test(u));
    const demoLinks = usableLinks.filter((u) => !/github\.com/i.test(u));
    let repoIdx = 0;
    let demoIdx = 0;

    for (let i = 0; i < projLines.length; i++) {
        const line = projLines[i];
        const isBullet = /^[-•*▪◦▸]/.test(line);
        if (isOnlyLinkLabels(line)) {
            if (current) {
                if (/\bgithub\b/i.test(line) && !current.githubUrl && repoLinks[repoIdx]) {
                    current.githubUrl = repoLinks[repoIdx++];
                }
                if (/\bdemo|live\b/i.test(line) && !current.demoUrl && demoLinks[demoIdx]) {
                    current.demoUrl = demoLinks[demoIdx++];
                }
            }
            continue;
        }
        // Merge line-wrapped project header lines ending with "|" or "GitHub"
        const looksLikeHeader = !isBullet && (
            line.includes('|') ||
            /\b(github|demo)\b/i.test(line) ||
            (line.length < 110 && !line.endsWith('.') && !/^(tech|technologies|stack|built with|tools)[:\s]/i.test(line))
        );
        if (looksLikeHeader) {
            if (current && current.title)
                projects.push(current);
            const hasGhLabel = /\bgithub\b/i.test(line);
            const hasDemoLabel = /\bdemo|live\b/i.test(line);
            const urls = line.match(urlRegex) || [];
            const cleanedLine = stripLinkLabels(line.replace(urlRegex, ''));
            const parts = cleanedLine.split(/\s*\|\s*/).map((s) => s.trim()).filter(Boolean);
            const rawTitle = parts[0] || cleanedLine;
            const techList = parts.length > 1
                ? parts.slice(1)
                    .join(', ')
                    .split(/[,;/]/)
                    .map((s) => stripLinkLabels(s))
                    .filter((s) => s && s.length > 1 && s.length < 36)
                : [];
            let githubUrl = urls.find((u) => /github\.com/i.test(u)) || '';
            let demoUrl = urls.find((u) => !/github\.com/i.test(u)) || '';
            if (!githubUrl && hasGhLabel && repoLinks[repoIdx]) {
                githubUrl = repoLinks[repoIdx++];
            }
            if (!demoUrl && hasDemoLabel && demoLinks[demoIdx]) {
                demoUrl = demoLinks[demoIdx++];
            }
            current = {
                title: rawTitle,
                slug: slugifyProject(rawTitle),
                category: techList[0] ? `${techList[0]} Project` : 'Project',
                shortDescription: '',
                detailedDescription: '',
                technologies: Array.from(new Set(techList)).slice(0, 10),
                githubUrl,
                demoUrl,
                features: [],
                sections: [],
                displayDate: '',
                readingTime: '3 min read',
                role: 'Creator',
                status: 'Completed',
            };
        }
        else if (current) {
            const clean = line.replace(/^[-•*▪◦▸]\s*/, '').trim();
            const urls = clean.match(urlRegex) || [];
            for (const u of urls) {
                if (/github\.com/i.test(u) && !current.githubUrl)
                    current.githubUrl = u;
                else if (!current.demoUrl && !/github\.com/i.test(u))
                    current.demoUrl = u;
            }
            if (/^(tech|technologies|stack|tools)[:\s]/i.test(clean)) {
                const techs = clean.split(/:/)[1]?.split(/[,;|]/).map((s) => s.trim()).filter(Boolean) || [];
                current.technologies = Array.from(new Set([...current.technologies, ...techs])).slice(0, 10);
            }
            else if (clean) {
                // Join PDF soft line-wraps when previous item didn't start a new bullet
                if (!isBullet && current.features.length > 0 && !/[.!?]$/.test(current.features[current.features.length - 1])) {
                    current.features[current.features.length - 1] += ` ${clean}`;
                }
                else if (!isBullet && current.shortDescription && current.features.length === 0 && !/[.!?]$/.test(current.shortDescription)) {
                    current.shortDescription += ` ${clean}`;
                }
                else if (!current.shortDescription) {
                    current.shortDescription = clean;
                }
                else {
                    current.features.push(clean);
                }
            }
        }
    }
    if (current && current.title)
        projects.push(current);

    return projects
        .filter((p) => p.title && p.title.length > 2 && !isOnlyLinkLabels(p.title))
        .map((p) => {
            const cleanShort = (p.shortDescription || '').replace(/\s+/g, ' ').trim();
            const cleanFeatures = (p.features || []).map((f) => f.replace(/\s+/g, ' ').trim()).filter(Boolean);
            const detailed = [cleanShort, ...cleanFeatures].filter(Boolean).join('\n\n');
            const sections = [
                ...(cleanShort ? [{ id: 'overview', title: 'Overview', blocks: [{ type: 'paragraph', text: cleanShort }] }] : []),
                ...(cleanFeatures.length > 0 ? [{ id: 'key-features', title: 'Key Features', blocks: [{ type: 'list', items: cleanFeatures }] }] : []),
            ];
            return {
                ...p,
                shortDescription: cleanShort || `Project extracted from resume: ${p.title}`,
                detailedDescription: detailed || cleanShort || p.title,
                features: cleanFeatures,
                sections: sections.length > 0 ? sections : [{ id: 'overview', title: 'Overview', blocks: [{ type: 'paragraph', text: cleanShort || p.title }] }],
            };
        });
}

function extractExperience(expLines = []) {
    if (expLines.length === 0)
        return [];
    const entries = [];
    let current = null;
    const dateRangeRegex = /\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?(19|20)\d{2}\s*[-–—to]+\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?((19|20)\d{2}|present|current)\b/i;

    for (const line of expLines) {
        const isBullet = /^[-•*▪◦▸]/.test(line);
        const dateMatch = line.match(dateRangeRegex);
        if (!isBullet && (dateMatch || (line.length < 85 && /intern|engineer|developer|designer|analyst|lead|manager|assistant|research/i.test(line)))) {
            if (current && (current.role || current.organization)) {
                entries.push(current);
            }
            const cleanTitle = line.replace(dateRangeRegex, '').trim();
            const parts = cleanTitle.split(/\s*(?:at|@|\||–|—|-)\s*/i).filter(Boolean);
            current = {
                role: parts[0] || cleanTitle || 'Role',
                organization: parts[1] || '',
                startDate: dateMatch ? dateMatch[0].split(/[-–—]|to/i)[0].trim() : '',
                endDate: dateMatch ? (dateMatch[2] || '').trim() : '',
                location: '',
                employmentType: /intern/i.test(line) ? 'Internship' : 'Full-time',
                description: '',
                responsibilities: [],
                technologies: [],
            };
        }
        else if (current) {
            const clean = line.replace(/^[-•*▪◦▸]\s*/, '').trim();
            if (!isBullet && !current.organization && clean.length < 60 && !clean.endsWith('.')) {
                current.organization = clean;
            }
            else if (clean) {
                current.responsibilities.push(clean);
                if (!current.description)
                    current.description = clean;
            }
        }
    }
    if (current && (current.role || current.organization)) {
        entries.push(current);
    }
    return entries;
}

function extractSimpleList(lines = [], mapper) {
    return lines
        .map((l) => l.replace(/^[-•*▪◦▸]\s*/, '').trim())
        .filter((l) => l.length > 3)
        .map(mapper);
}

export function parseResumeTextClient(text, pdfLinks = []) {
    const { lines, sections } = splitSections(text);
    const headerLines = sections.header || lines.slice(0, 6);
    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
    const githubMatch = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_-]+)/i);
    const linkedinMatch = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i);

    const candidateName = (headerLines[0] || lines[0] || 'Applicant')
        .replace(/[|•].*$/, '')
        .trim()
        .slice(0, 60);

    const summaryText = (sections.summary || []).join(' ').trim();
    const fallbackIntro = headerLines
        .slice(1, 4)
        .filter((l) => !l.includes('@') && !githubMatch?.[0]?.includes(l))
        .join(' ')
        .slice(0, 220);

    const now = Date.now();
    const addIds = (list, prefix) => list.map((item, idx) => ({
        ...item,
        id: `extracted-${prefix}-${now}-${idx}`,
        order: idx + 1,
    }));

    const education = addIds(extractEducation(sections.education), 'edu');
    const skills = addIds(extractSkills(text, sections.skills), 'sk');
    const experience = addIds(extractExperience(sections.experience), 'exp');
    const projects = addIds(extractProjects(sections.projects, pdfLinks), 'proj');
    const certifications = addIds(extractSimpleList(sections.certifications, (line) => ({
        name: line,
        issuingOrganization: '',
        issueDate: '',
        credentialId: '',
        credentialUrl: '',
        description: '',
    })), 'cert');
    const achievements = addIds(extractSimpleList(sections.achievements, (line) => ({
        title: line,
        organization: '',
        date: '',
        description: '',
        positionOrResult: '',
    })), 'ach');
    const hackathons = addIds(extractSimpleList(sections.hackathons, (line) => ({
        name: line,
        projectTitle: '',
        organizer: '',
        date: '',
        award: '',
        description: '',
        technologies: [],
    })), 'hack');

    const socialLinks = [
        ...(githubMatch ? [{ platform: 'github', url: `https://github.com/${githubMatch[1]}`, label: 'GitHub' }] : []),
        ...(linkedinMatch ? [{ platform: 'linkedin', url: `https://linkedin.com/in/${linkedinMatch[1]}`, label: 'LinkedIn' }] : []),
    ];

    return {
        personal: {
            name: candidateName,
            title: experience[0]?.role || 'Computer Science Student',
            headline: experience[0]?.role || 'Computer Science Student & Developer',
            email: emailMatch ? emailMatch[0] : '',
            phone: phoneMatch ? phoneMatch[0] : '',
            location: '',
            shortIntro: (summaryText || fallbackIntro).slice(0, 220),
            bio: (summaryText || fallbackIntro).slice(0, 480),
            currentEducation: education[0]?.degree || 'Computer Science',
        },
        education,
        skills,
        experience,
        projects,
        certifications,
        achievements,
        hackathons,
        socialLinks,
        summaryNote: 'Parsed directly in your browser.',
    };
}

function extractPdfStringsFromStream(content) {
    const out = [];
    const blocks = content.match(/BT[\s\S]*?ET/g) || [];
    for (const block of blocks) {
        const parts = [];
        const strMatches = block.match(/\((?:\\.|[^\\()])*\)/g);
        if (strMatches) {
            for (const s of strMatches) {
                const decoded = s
                    .slice(1, -1)
                    .replace(/\\n/g, '\n')
                    .replace(/\\r/g, ' ')
                    .replace(/\\t/g, ' ')
                    .replace(/\\\(/g, '(')
                    .replace(/\\\)/g, ')')
                    .replace(/\\\\/g, '\\');
                if (decoded.trim())
                    parts.push(decoded);
            }
        }
        if (parts.length > 0)
            out.push(parts.join(' ').replace(/\s+/g, ' ').trim());
    }
    return out.join('\n').trim();
}

async function decompressFlateBytes(bytes) {
    if (typeof DecompressionStream === 'undefined')
        return '';
    for (const format of ['deflate', 'deflate-raw']) {
        try {
            const ds = new DecompressionStream(format);
            const stream = new Blob([bytes]).stream().pipeThrough(ds);
            const ab = await new Response(stream).arrayBuffer();
            return new TextDecoder('latin1').decode(ab);
        }
        catch {
            // Try next deflate format
        }
    }
    return '';
}

async function extractPdfTextWithStreams(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    const directText = extractPdfStringsFromStream(binary);
    if (directText)
        return directText;

    // Decompress FlateDecode PDF streams (used by modern PDF generators like Docs/Word/Canva)
    const chunks = [];
    const streamRegex = /stream\r?\n/g;
    let match;
    while ((match = streamRegex.exec(binary)) !== null) {
        const start = match.index + match[0].length;
        const end = binary.indexOf('endstream', start);
        if (end === -1)
            break;
        let trimmedEnd = end;
        while (trimmedEnd > start && (bytes[trimmedEnd - 1] === 10 || bytes[trimmedEnd - 1] === 13)) {
            trimmedEnd--;
        }
        if (trimmedEnd <= start)
            continue;
        const decompressed = await decompressFlateBytes(bytes.subarray(start, trimmedEnd));
        if (decompressed && decompressed.includes('BT')) {
            const text = extractPdfStringsFromStream(decompressed);
            if (text)
                chunks.push(text);
        }
    }
    return chunks.join('\n').trim();
}

async function extractPdfTextInBrowser(arrayBuffer) {
    // 1. Primary: pdfjs-dist text & hyperlink annotation extraction
    let loadingTask = null;
    let combined = '';
    const links = [];
    try {
        const pdfjsLib = await import('pdfjs-dist');
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
            const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
            pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
        }

        loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(arrayBuffer.slice(0)),
            useSystemFonts: true,
            disableFontFace: true,
        });
        const pdf = await loadingTask.promise;
        const pageTexts = [];
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const content = await page.getTextContent();
            const lines = [];
            let lastY = null;
            let currentLine = [];
            for (const item of content.items) {
                if (!('str' in item))
                    continue;
                const y = Math.round(item.transform?.[5] ?? 0);
                if (lastY !== null && Math.abs(y - lastY) > 4) {
                    if (currentLine.length > 0) {
                        lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
                    }
                    currentLine = [];
                }
                if (item.str.trim()) {
                    currentLine.push(item.str.trim());
                }
                lastY = y;
            }
            if (currentLine.length > 0) {
                lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
            }
            pageTexts.push(lines.filter(Boolean).join('\n'));

            // Extract embedded PDF hyperlink annotations (GitHub / Demo URLs)
            try {
                const annots = await page.getAnnotations();
                for (const annot of annots) {
                    if (annot?.url && typeof annot.url === 'string' && !links.includes(annot.url)) {
                        links.push(annot.url);
                    }
                }
            }
            catch { }
        }
        combined = pageTexts.join('\n').trim();
    }
    catch (err) {
        console.warn('Browser PDF.js extraction failed, falling back to stream reader:', err);
    }
    finally {
        try {
            if (loadingTask && typeof loadingTask.destroy === 'function') {
                await loadingTask.destroy();
            }
        }
        catch { }
    }
    if (combined)
        return { text: combined, links };

    // 2. Fallback: raw & FlateDecode-compressed PDF stream extraction
    try {
        return { text: await extractPdfTextWithStreams(arrayBuffer), links };
    }
    catch (err) {
        console.warn('PDF stream fallback failed:', err);
        return { text: '', links: [] };
    }
}

async function extractDocxTextInBrowser(arrayBuffer) {
    const mammothModule = await import('mammoth');
    const mammoth = mammothModule.default || mammothModule;
    const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer.slice(0) });
    return (result.value || '').trim();
}

export async function parseResumeFileInBrowser(file, fileBase64) {
    const lowerName = (file.name || '').toLowerCase();
    const buffer = await file.arrayBuffer();
    let extractedText = '';
    let pdfLinks = [];

    if (lowerName.endsWith('.docx') || (file.type || '').includes('wordprocessingml')) {
        extractedText = await extractDocxTextInBrowser(buffer);
    }
    else if (lowerName.endsWith('.pdf') || (file.type || '').includes('pdf')) {
        const pdfResult = await extractPdfTextInBrowser(buffer);
        extractedText = pdfResult.text;
        pdfLinks = pdfResult.links;
    }
    else {
        extractedText = new TextDecoder('utf-8').decode(buffer).trim();
    }

    if (!extractedText) {
        return {
            success: false,
            error: 'Could not extract readable text from this file. Please upload a text-based PDF, DOCX, or TXT resume.',
        };
    }

    const extractedData = parseResumeTextClient(extractedText, pdfLinks);
    const resumeVersion = {
        id: `res-${Date.now()}`,
        fileName: file.name || 'Uploaded_Resume.pdf',
        fileSize: file.size || buffer.byteLength,
        uploadedAt: new Date().toISOString(),
        fileUrl: fileBase64,
        isActive: false,
        parsedSummary: `Extracted ${extractedData.skills.length} skills, ${extractedData.projects.length} projects, ${extractedData.experience.length} experiences, ${extractedData.education.length} education entries.`,
    };

    return {
        success: true,
        extractedData,
        resumeVersion,
        localMode: true,
    };
}
