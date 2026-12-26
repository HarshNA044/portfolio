/**
 * Browser-side image compression helpers that guarantee uploaded cover images,
 * screenshots, and logos stay sharp while fitting comfortably inside Firestore
 * field and document size limits (no silent dropping on Vercel/cloud refresh).
 */

function canvasExport(canvas, mime, quality) {
    try {
        return canvas.toDataURL(mime, quality);
    }
    catch {
        return '';
    }
}

function loadImageElement(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = (err) => reject(err);
        img.src = src;
    });
}

function encodeImageFitBudget(img, {
    maxDim = 1280,
    maxChars = 320000,
    preserveAlpha = false,
} = {}) {
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    if (!natW || !natH)
        return '';

    const dimSteps = Array.from(new Set([
        maxDim,
        Math.min(maxDim, 1080),
        Math.min(maxDim, 920),
        Math.min(maxDim, 760),
        Math.min(maxDim, 640),
        Math.min(maxDim, 480),
    ])).sort((a, b) => b - a);

    const qualities = [0.84, 0.76, 0.68, 0.58, 0.48, 0.38];

    // Prefer WebP (smaller + preserves transparency), then JPEG (universal fallback)
    const candidateMimes = preserveAlpha
        ? ['image/png', 'image/webp', 'image/jpeg']
        : ['image/webp', 'image/jpeg'];

    let smallest = '';

    for (const limit of dimSteps) {
        let w = natW;
        let h = natH;
        if (w > limit || h > limit) {
            if (w >= h) {
                h = Math.max(1, Math.round((h * limit) / w));
                w = limit;
            }
            else {
                w = Math.max(1, Math.round((w * limit) / h));
                h = limit;
            }
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            continue;

        // Fill white behind opaque JPEG exports so transparent PNGs never turn black
        for (const mime of candidateMimes) {
            ctx.clearRect(0, 0, w, h);
            if (mime === 'image/jpeg') {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, w, h);
            }
            ctx.drawImage(img, 0, 0, w, h);

            if (mime === 'image/png') {
                const out = canvasExport(canvas, 'image/png');
                if (out && (!smallest || out.length < smallest.length)) {
                    smallest = out;
                }
                if (out && out.startsWith('data:image/png') && out.length <= maxChars) {
                    return out;
                }
                continue;
            }

            for (const q of qualities) {
                const out = canvasExport(canvas, mime, q);
                // Some browsers ignore image/webp and fall back to image/png
                if (!out || (mime === 'image/webp' && !out.startsWith('data:image/webp'))) {
                    break;
                }
                if (!smallest || out.length < smallest.length) {
                    smallest = out;
                }
                if (out.length <= maxChars) {
                    return out;
                }
            }
        }
    }

    return smallest;
}

export async function compressImageDataUrl(dataUrl, {
    maxDim = 1280,
    maxChars = 320000,
    preserveAlpha = false,
} = {}) {
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) {
        return dataUrl || '';
    }
    if (dataUrl.length <= maxChars) {
        return dataUrl;
    }
    // Never rasterize SVG if it already fits in a safe budget
    if (dataUrl.startsWith('data:image/svg+xml') && dataUrl.length <= maxChars) {
        return dataUrl;
    }
    try {
        const img = await loadImageElement(dataUrl);
        const compressed = encodeImageFitBudget(img, { maxDim, maxChars, preserveAlpha });
        return compressed || dataUrl;
    }
    catch {
        return dataUrl;
    }
}

export function readImageFileAsCompressedDataUrl(file, {
    maxDim = 1280,
    maxChars = 320000,
    preserveAlpha = false,
} = {}) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const result = e.target?.result;
            if (!result || typeof result !== 'string') {
                return resolve('');
            }
            const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
            if (isSvg && result.length <= Math.min(180000, maxChars)) {
                return resolve(result);
            }
            const wantsAlpha = preserveAlpha || (isSvg && maxDim <= 320);
            const compressed = await compressImageDataUrl(result, {
                maxDim,
                maxChars,
                preserveAlpha: wantsAlpha,
            });
            resolve(compressed);
        };
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
    });
}
