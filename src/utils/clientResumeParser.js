// Client-side resume parser used as a fallback when the Express API backend is unavailable (e.g. static hosting)
import { parseResumeTextClient } from './resumeTextParser.js';

export { parseResumeTextClient };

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
        parsedSummary: `Extracted ${extractedData.skills.length} skills, ${extractedData.projects.length} projects, ${extractedData.achievements.length} achievements, ${extractedData.experience.length} experiences, ${extractedData.education.length} education entries.`,
    };

    return {
        success: true,
        extractedData,
        resumeVersion,
        localMode: true,
    };
}
