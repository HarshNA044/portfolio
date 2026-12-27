import { collection, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { auth, db, ADMIN_EMAIL, OperationType, handleFirestoreError } from '../firebase';
import { compressImageDataUrl } from '../utils/imageCompression';

const SITE_DOC_PATH = 'site/portfolio';
const PROJECTS_COLLECTION = 'projects';
const RESUME_FILES_COLLECTION = 'resume_files';
const CONTACT_COLLECTION = 'contact_messages';

function sanitizeId(raw, fallbackPrefix = 'item') {
    const cleaned = String(raw || '')
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 120);
    return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

function stripUndefinedDeep(value) {
    if (value === undefined)
        return undefined;
    if (value === null || typeof value !== 'object')
        return value;
    if (Array.isArray(value)) {
        return value
            .map((v) => stripUndefinedDeep(v))
            .filter((v) => v !== undefined);
    }
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) {
        return value;
    }
    const out = {};
    for (const [k, v] of Object.entries(value)) {
        if (v === undefined)
            continue;
        out[k] = stripUndefinedDeep(v);
    }
    return out;
}

function clampString(val, maxLen) {
    if (typeof val !== 'string')
        return '';
    return val.length > maxLen ? val.slice(0, maxLen) : val;
}

export function isAuthorizedFirebaseAdmin(user = auth?.currentUser) {
    if (!user || !user.emailVerified)
        return false;
    return (user.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export async function checkAdminStatus(user = auth?.currentUser) {
    if (!user || !user.emailVerified)
        return false;
    if ((user.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase())
        return true;
    if (!db)
        return false;
    try {
        const snap = await getDoc(doc(db, 'admins', sanitizeId(user.uid, 'uid')));
        return snap.exists();
    }
    catch {
        return false;
    }
}

function sanitizeProjectForFirestore(rawProject, uid, index) {
    const id = sanitizeId(rawProject.id || rawProject.slug || rawProject.title, `proj-${index}`);
    const rawThumb = typeof rawProject.thumbnailUrl === 'string' ? rawProject.thumbnailUrl : '';
    if (rawThumb.length > 395000) {
        throw new Error(`Cover image for "${rawProject.title || 'project'}" is too large for database storage (${Math.round(rawThumb.length / 1024)} KB). Please re-upload a smaller image or paste an image URL.`);
    }
    const thumb = rawThumb;

    const docData = {
        id,
        slug: clampString(rawProject.slug || '', 140),
        title: clampString(rawProject.title || 'Untitled Project', 160) || 'Untitled Project',
        tagline: clampString(rawProject.tagline || '', 300),
        category: clampString(rawProject.category || '', 120),
        shortDescription: clampString(rawProject.shortDescription || '', 1000),
        detailedDescription: clampString(rawProject.detailedDescription || '', 39000),
        thumbnailUrl: thumb,
        coverAlt: clampString(rawProject.coverAlt || '', 300),
        images: Array.isArray(rawProject.images)
            ? rawProject.images.filter((u) => typeof u === 'string' && u.length <= 300000).slice(0, 20)
            : [],
        screenshots: Array.isArray(rawProject.screenshots)
            ? rawProject.screenshots.slice(0, 20).map((s) => ({
                src: clampString(s?.src || '', 300000),
                alt: clampString(s?.alt || '', 240),
                caption: clampString(s?.caption || '', 300),
            }))
            : [],
        sections: Array.isArray(rawProject.sections)
            ? stripUndefinedDeep(rawProject.sections.slice(0, 30))
            : [],
        technologies: Array.isArray(rawProject.technologies)
            ? rawProject.technologies.map((t) => clampString(String(t || ''), 80)).filter(Boolean).slice(0, 40)
            : [],
        features: Array.isArray(rawProject.features)
            ? rawProject.features.map((f) => clampString(String(f || ''), 400)).filter(Boolean).slice(0, 40)
            : [],
        status: clampString(rawProject.status || 'Completed', 60),
        displayDate: clampString(rawProject.displayDate || '', 80),
        startDate: clampString(rawProject.startDate || '', 80),
        readingTime: clampString(rawProject.readingTime || '4 min read', 40),
        role: clampString(rawProject.role || '', 120),
        demoUrl: clampString(rawProject.demoUrl || '', 500),
        githubUrl: clampString(rawProject.githubUrl || '', 500),
        featured: Boolean(rawProject.featured),
        order: typeof rawProject.order === 'number' ? rawProject.order : index + 1,
    };
    return {
        ...stripUndefinedDeep(docData),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
    };
}

function sanitizePortfolioDocForFirestore(data, uid) {
    // Keep /site/portfolio compact (no base64 PDFs inside the main document)
    const compactResumes = Array.isArray(data.resumes)
        ? data.resumes.slice(0, 40).map((r) => ({
            id: sanitizeId(r?.id, 'res'),
            fileName: clampString(r?.fileName || 'resume.pdf', 200),
            fileSize: typeof r?.fileSize === 'number' ? r.fileSize : 0,
            uploadedAt: r?.uploadedAt || new Date().toISOString(),
            fileUrl: typeof r?.fileUrl === 'string' && !r.fileUrl.startsWith('data:')
                ? clampString(r.fileUrl, 500)
                : '',
            firestoreFileId: typeof r?.firestoreFileId === 'string' ? sanitizeId(r.firestoreFileId, 'rf') : '',
            isActive: Boolean(r?.isActive),
            parsedSummary: clampString(r?.parsedSummary || '', 500),
        }))
        : [];

    const activeResume = compactResumes.find((r) => r.isActive) || null;
    const rawResumeUrl = data.resume?.pdfUrl || '';
    const safeResumeUrl = typeof rawResumeUrl === 'string' && !rawResumeUrl.startsWith('data:')
        ? clampString(rawResumeUrl, 500)
        : (activeResume?.fileUrl || '');

    const cleanedPortfolio = stripUndefinedDeep({
        profile: data.profile || {},
        settings: {
            ...(data.settings || {}),
            lastPublishedAt: data.settings?.lastPublishedAt || new Date().toISOString(),
        },
        education: Array.isArray(data.education) ? data.education.slice(0, 50) : [],
        experience: Array.isArray(data.experience) ? data.experience.slice(0, 50) : [],
        skills: Array.isArray(data.skills) ? data.skills.slice(0, 200) : [],
        skillCategories: Array.isArray(data.skillCategories) ? data.skillCategories.slice(0, 40) : [],
        certifications: Array.isArray(data.certifications) ? data.certifications.slice(0, 100) : [],
        achievements: Array.isArray(data.achievements) ? data.achievements.slice(0, 100) : [],
        hackathons: Array.isArray(data.hackathons) ? data.hackathons.slice(0, 100) : [],
        resume: {
            pdfUrl: safeResumeUrl,
            firestoreFileId: activeResume?.firestoreFileId || clampString(data.resume?.firestoreFileId || '', 128),
            lastUpdated: clampString(data.resume?.lastUpdated || '', 80),
            fileSize: clampString(String(data.resume?.fileSize || ''), 60),
        },
        resumes: compactResumes,
        media: Array.isArray(data.media)
            ? data.media
                .filter((m) => !(typeof m?.url === 'string' && m.url.startsWith('data:') && m.url.length > 20000))
                .slice(0, 150)
            : [],
    });
    return {
        ...cleanedPortfolio,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
    };
}

export async function fetchResumeFileFromFirestore(fileId) {
    if (!fileId || !db)
        return null;
    const safeId = sanitizeId(fileId, 'rf');
    const path = `${RESUME_FILES_COLLECTION}/${safeId}`;
    try {
        const snap = await getDoc(doc(db, RESUME_FILES_COLLECTION, safeId));
        if (!snap.exists())
            return null;
        return snap.data()?.dataUrl || null;
    }
    catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
    }
}

export async function uploadResumeFileToFirestore({ id, fileName, mimeType, fileSize, dataUrl }) {
    const uid = auth?.currentUser?.uid;
    if (!uid || !db)
        throw new Error('Sign in with Google as admin to store files in Firebase.');
    if (!dataUrl || dataUrl.length > 840000) {
        return { stored: false, reason: 'File exceeds the 600KB Firestore document limit.' };
    }
    const safeId = sanitizeId(id || `resume-${Date.now()}`, 'resume');
    const path = `${RESUME_FILES_COLLECTION}/${safeId}`;
    try {
        await setDoc(doc(db, RESUME_FILES_COLLECTION, safeId), {
            id: safeId,
            fileName: clampString(fileName || 'resume.pdf', 200),
            mimeType: clampString(mimeType || 'application/pdf', 120),
            fileSize: typeof fileSize === 'number' ? fileSize : 0,
            dataUrl,
            updatedAt: serverTimestamp(),
            updatedBy: uid,
        });
        return { stored: true, fileId: safeId };
    }
    catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
    }
}

export async function loadPortfolioFromFirestore() {
    if (!db)
        return null;
    let siteData = null;
    try {
        const siteSnap = await getDoc(doc(db, 'site', 'portfolio'));
        if (siteSnap.exists()) {
            siteData = siteSnap.data();
        }
    }
    catch (error) {
        handleFirestoreError(error, OperationType.GET, SITE_DOC_PATH);
    }

    let projectsList = [];
    try {
        const projectsQuery = query(collection(db, PROJECTS_COLLECTION), limit(100));
        const projectsSnap = await getDocs(projectsQuery);
        projectsList = projectsSnap.docs.map((d) => ({ ...d.data(), id: d.id }));
        projectsList.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    }
    catch (error) {
        handleFirestoreError(error, OperationType.LIST, PROJECTS_COLLECTION);
    }

    if (!siteData && projectsList.length === 0) {
        return null;
    }

    // Hydrate active resume data URL if stored inside /resume_files/{fileId}
    let hydratedResume = siteData?.resume ? { ...siteData.resume } : undefined;
    let hydratedResumes = Array.isArray(siteData?.resumes) ? siteData.resumes.map((r) => ({ ...r })) : [];
    const activeResume = hydratedResumes.find((r) => r.isActive);
    const activeFileId = activeResume?.firestoreFileId || hydratedResume?.firestoreFileId;
    if (activeFileId) {
        try {
            const dataUrl = await fetchResumeFileFromFirestore(activeFileId);
            if (dataUrl) {
                if (activeResume)
                    activeResume.fileUrl = dataUrl;
                hydratedResume = { ...(hydratedResume || {}), pdfUrl: dataUrl };
            }
        }
        catch {
            // Leave existing metadata URL in place
        }
    }

    return {
        ...(siteData || {}),
        resume: hydratedResume,
        resumes: hydratedResumes,
        projects: projectsList,
    };
}

export async function savePortfolioToFirestore(fullData) {
    const uid = auth?.currentUser?.uid;
    if (!uid || !db) {
        throw new Error('Admin Google sign-in is required to publish changes to Firebase.');
    }

    // Upload any active data-URL resume PDF (< 840KB base64) to /resume_files/{id}
    const preparedResumes = [];
    for (const r of (Array.isArray(fullData.resumes) ? fullData.resumes : [])) {
        const safeId = sanitizeId(r?.id, 'res');
        let firestoreFileId = r?.firestoreFileId || '';
        if (typeof r?.fileUrl === 'string' && r.fileUrl.startsWith('data:') && r.fileUrl.length <= 840000 && !firestoreFileId) {
            const uploadRes = await uploadResumeFileToFirestore({
                id: safeId,
                fileName: r.fileName || 'resume.pdf',
                mimeType: 'application/pdf',
                fileSize: r.fileSize || 0,
                dataUrl: r.fileUrl,
            });
            if (uploadRes.stored) {
                firestoreFileId = uploadRes.fileId;
            }
        }
        preparedResumes.push({ ...r, id: safeId, firestoreFileId });
    }

    const preparedData = {
        ...fullData,
        resumes: preparedResumes,
    };

    const rawProjects = Array.isArray(preparedData.projects) ? preparedData.projects : [];
    const incomingProjects = [];
    for (const p of rawProjects) {
        const nextThumb = (typeof p?.thumbnailUrl === 'string' && p.thumbnailUrl.startsWith('data:') && p.thumbnailUrl.length > 320000)
            ? await compressImageDataUrl(p.thumbnailUrl, { maxDim: 1280, maxChars: 320000 })
            : p?.thumbnailUrl;

        const nextImages = Array.isArray(p?.images)
            ? await Promise.all(p.images.map((u) => (typeof u === 'string' && u.startsWith('data:') && u.length > 220000)
                ? compressImageDataUrl(u, { maxDim: 1120, maxChars: 220000 })
                : u))
            : p?.images;

        const nextScreenshots = Array.isArray(p?.screenshots)
            ? await Promise.all(p.screenshots.map(async (s) => ({
                ...s,
                src: (typeof s?.src === 'string' && s.src.startsWith('data:') && s.src.length > 220000)
                    ? await compressImageDataUrl(s.src, { maxDim: 1120, maxChars: 220000 })
                    : (s?.src || ''),
            })))
            : p?.screenshots;

        const nextSections = Array.isArray(p?.sections)
            ? await Promise.all(p.sections.map(async (sec) => ({
                ...sec,
                blocks: Array.isArray(sec?.blocks)
                    ? await Promise.all(sec.blocks.map(async (blk) => {
                        if (blk?.type === 'image' && typeof blk.src === 'string' && blk.src.startsWith('data:') && blk.src.length > 220000) {
                            return { ...blk, src: await compressImageDataUrl(blk.src, { maxDim: 1120, maxChars: 220000 }) };
                        }
                        return blk;
                    }))
                    : [],
            })))
            : p?.sections;

        incomingProjects.push({
            ...p,
            thumbnailUrl: nextThumb,
            images: nextImages,
            screenshots: nextScreenshots,
            sections: nextSections,
        });
    }
    const sanitizedProjects = incomingProjects.map((p, idx) => sanitizeProjectForFirestore(p, uid, idx));
    const incomingIds = new Set(sanitizedProjects.map((p) => p.id));

    // Query existing projects so deleted items are removed from Firestore
    let existingIds = [];
    try {
        const existingSnap = await getDocs(query(collection(db, PROJECTS_COLLECTION), limit(100)));
        existingIds = existingSnap.docs.map((d) => d.id);
    }
    catch (error) {
        handleFirestoreError(error, OperationType.LIST, PROJECTS_COLLECTION);
    }

    const batch = writeBatch(db);
    batch.set(doc(db, 'site', 'portfolio'), sanitizePortfolioDocForFirestore(preparedData, uid));

    for (const proj of sanitizedProjects) {
        batch.set(doc(db, PROJECTS_COLLECTION, proj.id), proj);
    }

    for (const oldId of existingIds) {
        if (!incomingIds.has(oldId)) {
            batch.delete(doc(db, PROJECTS_COLLECTION, oldId));
        }
    }

    try {
        await batch.commit();
    }
    catch (error) {
        handleFirestoreError(error, OperationType.WRITE, SITE_DOC_PATH);
    }

    return {
        success: true,
        lastPublishedAt: preparedData.settings?.lastPublishedAt || new Date().toISOString(),
    };
}

export async function submitContactMessageToFirestore({ name, email, message }) {
    if (!db) {
        throw new Error('Firebase is not configured.');
    }
    const id = sanitizeId(`msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, 'msg');
    const path = `${CONTACT_COLLECTION}/${id}`;
    try {
        await setDoc(doc(db, CONTACT_COLLECTION, id), {
            name: clampString(String(name || '').trim(), 120),
            email: clampString(String(email || '').trim(), 180),
            message: clampString(String(message || '').trim(), 4000),
            createdAt: serverTimestamp(),
        });
        return { success: true, message: 'Your message has been received! Thank you for reaching out.' };
    }
    catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
    }
}
