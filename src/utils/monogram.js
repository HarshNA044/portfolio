/**
 * Generates clean, crisp monogram letters for organizations and educational institutions.
 * Extracts acronyms from parentheses e.g. "Physics Wallah (PW)" -> "PW",
 * or derives initials from primary words e.g. "Edunet Foundation" -> "EF",
 * "Atma Ram Sanatan Dharma College" -> "ARSD".
 */
export const getEntityMonogram = (name, fallback = 'EX') => {
    if (!name || !name.trim())
        return fallback;
    const trimmed = name.trim();
    // 1. Look for explicit acronym in parentheses: e.g. "Physics Wallah (PW)" -> "PW"
    const parenMatch = trimmed.match(/\(([A-Za-z0-9&]{2,5})\)/);
    if (parenMatch && parenMatch[1]) {
        if (parenMatch[1].length <= 4) {
            return parenMatch[1].toUpperCase();
        }
    }
    // 2. Remove parenthetical text for clean word extraction
    const mainPart = trimmed.replace(/\(.*?\)/g, '').trim();
    // Common stop words to exclude from initials
    const stopWords = new Set([
        'and', 'of', 'the', 'for', 'in', 'at', 'with', '&', 'on', 'to', 'a', 'an'
    ]);
    const words = mainPart
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(Boolean)
        .filter((w) => !stopWords.has(w.toLowerCase()));
    if (words.length === 0) {
        return (mainPart || trimmed).slice(0, 2).toUpperCase();
    }
    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }
    if (words.length === 2) {
        return (words[0][0] + words[1][0]).toUpperCase();
    }
    if (words.length === 3) {
        return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
    }
    // 4 or more words: e.g. "Atma Ram Sanatan Dharma College" -> "ARSD"
    return words
        .slice(0, 4)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
};
