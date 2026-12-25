// Pure, environment-agnostic resume text parser shared by server fallback and browser fallback.
// Extracts profile, education, skills, experience, projects, certifications, achievements, and hackathons.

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
    ['Google Colab', 'Developer Tools'],
    ['Jupyter', 'Developer Tools'],
    ['Google AI Studio', 'Developer Tools'],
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
    ['OpenCV', 'AI / Machine Learning'],
    ['Machine Learning', 'AI / Machine Learning'],
    ['Deep Learning', 'AI / Machine Learning'],
    ['NLP', 'AI / Machine Learning'],
    ['OpenAI', 'AI / Machine Learning'],
    ['Gemini', 'AI / Machine Learning'],
    ['LangChain', 'AI / Machine Learning'],
    ['Pandas', 'AI / Machine Learning'],
    ['NumPy', 'AI / Machine Learning'],
    ['Matplotlib', 'AI / Machine Learning'],
    ['Seaborn', 'AI / Machine Learning'],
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
    experience: /^(experience|work\s+experience|employment|internships?(\s*(&|and)\s*work\s+experience)?|professional\s+experience)$/i,
    projects: /^(projects?|personal\s+projects?|academic\s+projects?|technical\s+projects?|selected\s+projects?|featured\s+projects?|key\s+projects?|major\s+projects?|software\s+projects?|web\s+projects?|mini\s+projects?)$/i,
    skills: /^(skills|technical\s+skills|tech\s+stack|technologies|competencies|tools(\s*(&|and)\s*technologies)?)$/i,
    certifications: /^(certifications?|certificates?|licenses?(\s*(&|and)\s*certifications?)?|courses?(\s*(&|and)\s*certifications?)?)$/i,
    achievements: /^(achievements?|key\s+achievements?|notable\s+achievements?|academic\s+awards?(\s*(&|and)\s*achievements?)?|awards?(\s*(&|and)\s*(honors?|honours?|achievements?))?|honors?(\s*(&|and)\s*(awards?|achievements?))?|honours?(\s*(&|and)\s*(awards?|achievements?))?|achievements?\s*(&|and)\s*(awards?|honors?|honours?|certifications?)|accomplishments?|extra[\s-]?curricular(\s+activities)?(\s*(&|and)\s*achievements?)?|co[\s-]?curricular(\s+activities)?(\s*(&|and)\s*achievements?)?)$/i,
    leadership: /^(positions?\s+of\s+responsibility|leadership(\s*(&|and)\s*roles?)?|volunteer(ing)?|roles?(\s*(&|and)\s*responsibilities)?)$/i,
    hackathons: /^(hackathons?|competitions?)$/i,
};

const BULLET_PREFIX_REGEX = /^[-•*▪◦▸●‣]\s*/;
const PAGE_FOOTER_REGEX = /^(?:--\s*\d+\s*of\s*\d+\s*--|page\s+\d+(?:\s+of\s+\d+)?)$/i;
const URL_REGEX = /https?:\/\/[^\s,)>\]"']+/gi;
const DATE_TOKEN_REGEX = /\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(19|20)\d{2}\b/i;

function isBulletLine(line) {
    return BULLET_PREFIX_REGEX.test(line);
}

function stripBulletPrefix(line) {
    return line.replace(BULLET_PREFIX_REGEX, '').trim();
}

function joinWrappedText(prev, next) {
    if (!prev)
        return next;
    if (!next)
        return prev;
    // Re-join hyphenated PDF word wraps like "engineer-" + "ing" -> "engineering"
    if (/[A-Za-z]-$/.test(prev) && /^[a-z]/.test(next)) {
        return `${prev.slice(0, -1)}${next}`;
    }
    return `${prev} ${next}`;
}

function mergeBulletItems(lines = []) {
    const items = [];
    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line)
            continue;
        if (isBulletLine(line)) {
            const clean = stripBulletPrefix(line);
            if (clean)
                items.push(clean);
            continue;
        }
        if (items.length === 0) {
            items.push(line);
            continue;
        }
        const prev = items[items.length - 1];
        const prevIncomplete = /[A-Za-z]-$/.test(prev) || /[,;:(]$/.test(prev) || !/[.!?]$/.test(prev);
        const startsLikeContinuation = /^[a-z]/.test(line) || /^(and|or|to|of|for|in|with|on|at|by|from|via|that|which|where|as|into|using)\b/i.test(line);
        const looksLikeStandaloneHeader = line.includes(':') && line.length < 75 && !prevIncomplete;
        if (prevIncomplete || (startsLikeContinuation && !looksLikeStandaloneHeader)) {
            items[items.length - 1] = joinWrappedText(prev, line);
        }
        else {
            items.push(line);
        }
    }
    return items.map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s.length > 3);
}

function detectSectionHeader(line) {
    const clean = line.replace(/[:\-–—_]+$/g, '').trim();
    if (!clean || clean.length > 64)
        return null;
    for (const [key, pattern] of Object.entries(SECTION_HEADERS)) {
        if (pattern.test(clean))
            return key;
    }
    return null;
}

function splitSections(rawText) {
    const lines = String(rawText || '')
        .replace(/\r/g, '\n')
        .split('\n')
        .map((l) => l.replace(/\s+/g, ' ').trim())
        .filter((l) => Boolean(l) && !PAGE_FOOTER_REGEX.test(l));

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
    const yearRangeRegex = /(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?\b(19|20)\d{2}\b(?:\s*[-–—to]+\s*((?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(?:19|20)\d{2}|present|current|expected))?/i;
    const gpaRegex = /(?:CGPA|GPA|Grade|Percentage)[:\s]*([\d.]+\s*(?:\/\s*[\d.]+|%)?)|(\d+(?:\.\d+)?\s*\/\s*10)\s*CGPA/i;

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
                grade: gpaMatch ? (gpaMatch[1] || gpaMatch[2] || '').trim() : '',
                location: '',
                relevantCoursework: [],
            };
        }
        else if (current) {
            if (!current.institution && /(university|college|institute|school|academy)/i.test(line)) {
                current.institution = line.replace(yearRangeRegex, '').replace(gpaRegex, '').trim();
            }
            if (!current.grade) {
                const gpaMatch = line.match(gpaRegex);
                if (gpaMatch)
                    current.grade = (gpaMatch[1] || gpaMatch[2] || '').trim();
            }
            if (!current.startYear) {
                const yearMatch = line.match(yearRangeRegex);
                if (yearMatch) {
                    current.startYear = yearMatch[0].match(/\b(19|20)\d{2}\b/)?.[0] || '';
                    current.endYear = yearMatch[2] || '';
                }
            }
            const passingMatch = line.match(/passing\s+year[:\s]*((19|20)\d{2})/i);
            if (passingMatch && (!current.endYear || /present|current/i.test(current.endYear))) {
                current.endYear = passingMatch[1];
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
    return entries.map((e) => {
        const degree = e.degree || 'Degree';
        const hasFieldInDegree = /\b(computer science|physical science|information technology|software|engineering|mathematics|physics|commerce|arts|data science|ai|economics)\b/i.test(degree);
        let fieldOfStudy = e.fieldOfStudy || '';
        if (!fieldOfStudy && !hasFieldInDegree) {
            fieldOfStudy = 'Computer Science';
        }
        return {
            ...e,
            institution: e.institution || 'University / College',
            degree,
            fieldOfStudy,
        };
    });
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
    let lastRawLine = '';
    // Collect project-relevant hyperlinks (ignore profile github/linkedin/mailto links)
    const usableLinks = (pdfLinks || []).filter((u) => {
        if (!u || typeof u !== 'string')
            return false;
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

    const isContinuationLine = (line) => {
        if (!current || !lastRawLine)
            return false;
        // Explicit link headers like "Project | React GitHub | Demo" are never continuations
        if (line.includes('|') || /\b(github|demo|live\s*link|source\s*code)\b/i.test(line))
            return false;
        // If previous line ended with a hyphen, comma, or lacked terminal punctuation while inside a description/bullet
        if (/[A-Za-z]-$/.test(lastRawLine) || /[,;:(]$/.test(lastRawLine))
            return true;
        if (/^[a-z]/.test(line))
            return true;
        const inBulletBody = current.features.length > 0 || Boolean(current.shortDescription);
        if (inBulletBody && !/[.!?]$/.test(lastRawLine))
            return true;
        return false;
    };

    for (let i = 0; i < projLines.length; i++) {
        const line = projLines[i];
        const isBullet = isBulletLine(line);
        if (isOnlyLinkLabels(line)) {
            if (current) {
                if (/\bgithub\b/i.test(line) && !current.githubUrl && repoLinks[repoIdx]) {
                    current.githubUrl = repoLinks[repoIdx++];
                }
                if (/\bdemo|live\b/i.test(line) && !current.demoUrl && demoLinks[demoIdx]) {
                    current.demoUrl = demoLinks[demoIdx++];
                }
            }
            lastRawLine = line;
            continue;
        }
        const continuation = !isBullet && isContinuationLine(line);
        const looksLikeTechMeta = /^(tech|technologies|stack|built with|tools)[:\s]/i.test(line);
        const looksLikeHeader = !isBullet && !continuation && !looksLikeTechMeta && (
            line.includes('|') ||
            /\b(github|demo|live\s*link)\b/i.test(line) ||
            (line.length < 110 && !/[.!?]$/.test(line) && /^[A-Z0-9"']/.test(line))
        );

        if (looksLikeHeader) {
            if (current && current.title)
                projects.push(current);
            const hasGhLabel = /\bgithub\b/i.test(line);
            const hasDemoLabel = /\bdemo|live\b/i.test(line);
            const urls = line.match(URL_REGEX) || [];
            const cleanedLine = stripLinkLabels(line.replace(URL_REGEX, ''));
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
            const clean = stripBulletPrefix(line);
            const urls = clean.match(URL_REGEX) || [];
            for (const u of urls) {
                if (/github\.com/i.test(u) && !current.githubUrl)
                    current.githubUrl = u;
                else if (!current.demoUrl && !/github\.com/i.test(u))
                    current.demoUrl = u;
            }
            if (looksLikeTechMeta) {
                const techs = clean.split(/:/)[1]?.split(/[,;|]/).map((s) => s.trim()).filter(Boolean) || [];
                current.technologies = Array.from(new Set([...current.technologies, ...techs])).slice(0, 10);
            }
            else if (clean) {
                if (!isBullet && current.features.length > 0 && !/[.!?]$/.test(current.features[current.features.length - 1])) {
                    current.features[current.features.length - 1] = joinWrappedText(current.features[current.features.length - 1], clean);
                }
                else if (!isBullet && current.shortDescription && current.features.length === 0 && !/[.!?]$/.test(current.shortDescription)) {
                    current.shortDescription = joinWrappedText(current.shortDescription, clean);
                }
                else if (!current.shortDescription) {
                    current.shortDescription = clean;
                }
                else {
                    current.features.push(clean);
                }
            }
        }
        lastRawLine = line;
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

function extractAchievementPosition(text) {
    const patterns = [
        /\b(1st|2nd|3rd|\d+(?:st|nd|rd|th))\s*(?:place|rank|prize|position)\b/i,
        /\b(semi[\s-]?finalist|finalist|winner|first\s+winner|runner[\s-]?up|top\s+\d+%?|gold\s+medalist|silver\s+medalist|bronze\s+medalist|gold\s+medal|silver\s+medal|bronze\s+medal|honorable\s+mention|best\s+[\w\s]{2,24}|scholar(?:ship)?|distinction)\b/i,
        /\b(skill\s+badge|certification|certified)\b/i,
    ];
    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) {
            return match[0].trim();
        }
    }
    return '';
}

function extractAchievementOrganization(text) {
    const patterns = [
        /\borganiz(?:ed|er)\s+by\s+(?:the\s+)?([^.,;()]+?)(?=\s+(?:and|to|with|for|in|at)\b|[.,;]|$)/i,
        /\bhosted\s+(?:on|by)\s+(?:the\s+)?([^.,;()]+?)(?=\s+(?:and|to|with|for|in|at)\b|[.,;]|$)/i,
        /\bvia\s+([^.,;()]+?)(?=\s+(?:gaining|mastering|designing|learning|with|to|and)\b|[.,;]|$)/i,
        /\b(?:cleared|earned)\s+the\s+([A-Z][A-Za-z0-9\s.&+-]{2,36}?)\s+(?:skills?\s+assessment|skill\s+badge|certificate|certification|award|scholarship)\b/i,
        /\bissued\s+by\s+(?:the\s+)?([^.,;()]+?)(?=[.,;]|$)/i,
        /\bawarded\s+by\s+(?:the\s+)?([^.,;()]+?)(?=[.,;]|$)/i,
    ];
    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
            const candidate = match[1].trim().replace(/^(?:the|a|an)\s+/i, '');
            if (candidate.length >= 2 && candidate.length <= 65) {
                return candidate;
            }
        }
    }
    return '';
}

function deriveAchievementTitle(raw) {
    // 1. Explicit "Title: Description" format (e.g., "Finalist, 'Pitchcraft' Hackathon (2025): Selected as...")
    const colonIdx = raw.indexOf(':');
    if (colonIdx > 3 && colonIdx <= 95) {
        return {
            title: raw.slice(0, colonIdx).trim(),
            description: raw.slice(colonIdx + 1).trim(),
        };
    }
    // 2. Concise single-line achievement
    if (raw.length <= 112) {
        return {
            title: raw.replace(/\.$/, '').trim(),
            description: '',
        };
    }
    // 3. Longer sentence: split cleanly at descriptive participle clause or comma/period
    const clauseMatch = raw.match(/^(.{18,112}?)(?:,\s+(?:gaining|mastering|designing|learning|building|demonstrating|leading|achieving|where|which)\b|\.\s+)/i);
    if (clauseMatch && clauseMatch[1]) {
        return {
            title: clauseMatch[1].trim().replace(/[.,;:]+$/, ''),
            description: raw,
        };
    }
    const commaIdx = raw.indexOf(',');
    if (commaIdx >= 18 && commaIdx <= 112) {
        return {
            title: raw.slice(0, commaIdx).trim(),
            description: raw,
        };
    }
    return {
        title: `${raw.slice(0, 108).replace(/\s+\S*$/, '').trim()}...`,
        description: raw,
    };
}

function extractAchievements(achLines = []) {
    if (achLines.length === 0)
        return [];
    const mergedItems = mergeBulletItems(achLines);
    const seen = new Set();
    const results = [];

    for (const item of mergedItems) {
        const cleanItem = item.replace(/\s+/g, ' ').trim();
        const dedupeKey = cleanItem.toLowerCase();
        if (cleanItem.length < 6 || seen.has(dedupeKey))
            continue;
        seen.add(dedupeKey);

        const urls = cleanItem.match(URL_REGEX) || [];
        const withoutUrls = cleanItem.replace(URL_REGEX, '').replace(/\s+/g, ' ').trim();
        const dateMatch = withoutUrls.match(DATE_TOKEN_REGEX);
        const positionOrResult = extractAchievementPosition(withoutUrls);
        const organization = extractAchievementOrganization(withoutUrls);
        const { title, description } = deriveAchievementTitle(withoutUrls);

        results.push({
            title: title || withoutUrls.slice(0, 80),
            organization,
            date: dateMatch ? dateMatch[0].trim() : '',
            positionOrResult,
            description,
            externalUrl: urls[0] || '',
        });
    }
    return results;
}

function extractExperience(expLines = []) {
    if (expLines.length === 0)
        return [];
    const entries = [];
    let current = null;
    const dateRangeRegex = /\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(19|20)\d{2}\s*[-–—to]+\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?((19|20)\d{2}|present|current)\b/i;

    for (const line of expLines) {
        const isBullet = isBulletLine(line);
        const dateMatch = line.match(dateRangeRegex);
        if (!isBullet && (dateMatch || (line.length < 85 && !/[.!?]$/.test(line) && /\b(intern|engineer|developer|designer|analyst|lead|manager|assistant|research|ambassador)\b/i.test(line)))) {
            if (current && (current.role || current.organization)) {
                entries.push(current);
            }
            const cleanTitle = line.replace(dateRangeRegex, '').trim();
            const parts = cleanTitle.split(/\s*(?:at|@|\||–|—|-)\s*/i).filter(Boolean);
            current = {
                role: parts[0] || cleanTitle || 'Role',
                organization: parts[1] || '',
                startDate: dateMatch ? dateMatch[0].split(/[-–—]|\bto\b/i)[0].trim() : '',
                endDate: dateMatch ? (dateMatch[2] || '').trim() : '',
                location: '',
                employmentType: /intern/i.test(line) ? 'Internship' : 'Full-time',
                description: '',
                responsibilities: [],
                technologies: [],
            };
        }
        else if (current) {
            const clean = stripBulletPrefix(line);
            if (!isBullet && current.responsibilities.length > 0 && !/[.!?]$/.test(current.responsibilities[current.responsibilities.length - 1])) {
                current.responsibilities[current.responsibilities.length - 1] = joinWrappedText(
                    current.responsibilities[current.responsibilities.length - 1],
                    clean
                );
            }
            else if (!isBullet && !current.organization && clean.length < 60 && !clean.endsWith('.')) {
                current.organization = clean;
            }
            else if (clean) {
                current.responsibilities.push(clean);
            }
        }
    }
    if (current && (current.role || current.organization)) {
        entries.push(current);
    }
    return entries.map((e) => ({
        ...e,
        description: e.responsibilities.length > 0 ? '' : (e.description || ''),
    }));
}

function extractSimpleList(lines = [], mapper) {
    return mergeBulletItems(lines).map(mapper);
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
    const CERT_ITEM_REGEX = /\b(certif(?:ied|ication|icate)|skill\s+badge|course\s+via|coursera|udemy|simplilearn)\b/i;
    const AWARD_ITEM_REGEX = /\b(finalist|semi[\s-]?finalist|winner|runner[\s-]?up|place|rank|prize|medal|hackathon|competition|scholarship|awarded|honored)\b/i;
    const rawAchievements = extractAchievements(sections.achievements);
    const splitCertsFromAch = [];
    const pureAchievements = [];
    for (const ach of rawAchievements) {
        const textBlob = `${ach.title} ${ach.description} ${ach.positionOrResult}`;
        if (CERT_ITEM_REGEX.test(textBlob) && !AWARD_ITEM_REGEX.test(textBlob)) {
            splitCertsFromAch.push({
                name: ach.title,
                issuingOrganization: ach.organization,
                issueDate: ach.date,
                credentialId: '',
                credentialUrl: ach.externalUrl || '',
                description: ach.description,
                skills: [],
            });
        }
        else {
            pureAchievements.push(ach);
        }
    }
    const explicitCerts = extractSimpleList(sections.certifications, (line) => ({
        name: line,
        issuingOrganization: extractAchievementOrganization(line),
        issueDate: (line.match(DATE_TOKEN_REGEX) || [])[0] || '',
        credentialId: '',
        credentialUrl: (line.match(URL_REGEX) || [])[0] || '',
        description: '',
        skills: [],
    }));
    const certifications = addIds([...explicitCerts, ...splitCertsFromAch], 'cert');
    const achievements = addIds(pureAchievements, 'ach');
    const hackathons = addIds(extractSimpleList(sections.hackathons, (line) => ({
        name: line,
        projectTitle: '',
        organizer: extractAchievementOrganization(line),
        date: (line.match(DATE_TOKEN_REGEX) || [])[0] || '',
        award: extractAchievementPosition(line),
        description: '',
        technologies: [],
    })), 'hack');

    const socialLinks = [
        ...(githubMatch ? [{ platform: 'github', url: `https://github.com/${githubMatch[1]}`, label: 'GitHub' }] : []),
        ...(linkedinMatch ? [{ platform: 'linkedin', url: `https://linkedin.com/in/${linkedinMatch[1]}`, label: 'LinkedIn' }] : []),
    ];

    const fullSummary = (summaryText || fallbackIntro).replace(/\s+/g, ' ').trim();
    const firstSentenceMatch = fullSummary.match(/^.{20,240}?[.!?](?:\s|$)/);
    const shortIntro = firstSentenceMatch
        ? firstSentenceMatch[0].trim()
        : fullSummary.length > 220
            ? `${fullSummary.slice(0, 220).replace(/\s+\S*$/, '').trim()}...`
            : fullSummary;

    return {
        personal: {
            name: candidateName,
            title: experience[0]?.role || 'Computer Science Student',
            headline: experience[0]?.role || 'Computer Science Student & Developer',
            email: emailMatch ? emailMatch[0] : '',
            phone: phoneMatch ? phoneMatch[0] : '',
            location: '',
            shortIntro,
            bio: fullSummary,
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
        summaryNote: `Extracted ${skills.length} skills, ${projects.length} projects, ${achievements.length} achievements, ${certifications.length} certifications, and ${experience.length} experiences.`,
    };
}
