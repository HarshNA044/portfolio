const ISO_DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_DATETIME_RE = /^(\d{4})-(\d{2})-(\d{2})T/;
const NUMERIC_DAY_RE = /\b\d{1,2}\/\d{1,2}\/\d{4}\b|\b\d{4}-\d{1,2}-\d{1,2}\b/;
const MONTH_NAME_RE = /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i;

export function normalizeExternalUrl(value) {
    const raw = String(value || '').trim();
    if (!raw)
        return '';
    if (/^(javascript|vbscript|data):/i.test(raw))
        return '';
    if (/^(https?:\/\/|mailto:|tel:|#)/i.test(raw))
        return raw;
    return `https://${raw}`;
}

export function hasDayComponent(value) {
    const raw = String(value || '').trim();
    if (!raw)
        return false;
    if (NUMERIC_DAY_RE.test(raw))
        return true;
    if (MONTH_NAME_RE.test(raw)) {
        // e.g. "February 14, 2026" or "14 Feb 2026"
        return /\b(0?[1-9]|[12]\d|3[01])(?:st|nd|rd|th)?\b/.test(raw) && /\b\d{4}\b/.test(raw);
    }
    return false;
}

export function parseDateLocally(value) {
    const raw = String(value || '').trim();
    if (!raw)
        return null;

    const isoOnly = raw.match(ISO_DATE_ONLY_RE);
    if (isoOnly) {
        const year = Number(isoOnly[1]);
        const month = Number(isoOnly[2]);
        const day = Number(isoOnly[3]);
        const d = new Date(year, month - 1, day);
        if (d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day) {
            return d;
        }
        return null;
    }

    const isoPrefix = raw.match(ISO_DATETIME_RE);
    if (isoPrefix) {
        const year = Number(isoPrefix[1]);
        const month = Number(isoPrefix[2]);
        const day = Number(isoPrefix[3]);
        const d = new Date(year, month - 1, day);
        if (d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day) {
            return d;
        }
        return null;
    }

    if (hasDayComponent(raw)) {
        const parsed = new Date(raw.replace(/(\d)(st|nd|rd|th)\b/gi, '$1'));
        if (!Number.isNaN(parsed.getTime())) {
            return parsed;
        }
    }

    return null;
}

export function formatExactDate(value) {
    const raw = String(value || '').trim();
    if (!raw)
        return '';

    const parsed = parseDateLocally(raw);
    if (parsed) {
        return parsed.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    }

    return raw;
}

export function toIsoDateString(value) {
    const raw = String(value || '').trim();
    if (!raw)
        return '';

    const parsed = parseDateLocally(raw);
    if (!parsed)
        return '';

    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function getTodayIsoDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function resolveProjectDisplayDate(project) {
    if (!project)
        return '';

    const candidates = [
        project.date,
        project.endDate,
        project.startDate,
        project.displayDate,
    ]
        .map((v) => String(v || '').trim())
        .filter(Boolean);

    const exact = candidates.find((c) => hasDayComponent(c));
    if (exact)
        return formatExactDate(exact);

    return candidates.length > 0 ? formatExactDate(candidates[0]) : '';
}
