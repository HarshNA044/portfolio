import { useState, useEffect, useCallback } from 'react';
const STORAGE_KEY = 'portfolio_theme_pref';
function getInitialPreference() {
    if (typeof window === 'undefined')
        return 'dark';
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'light' || saved === 'dark')
            return saved;
    }
    catch { }
    return 'dark';
}
function applyThemeClass(resolved) {
    const root = document.documentElement;
    if (resolved === 'dark') {
        root.classList.add('dark');
    }
    else {
        root.classList.remove('dark');
    }
}
export function useTheme() {
    const [preference, setPreferenceState] = useState(getInitialPreference);
    useEffect(() => {
        applyThemeClass(preference);
    }, [preference]);
    const setPreference = useCallback((next) => {
        setPreferenceState(next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        }
        catch { }
    }, []);
    const toggleTheme = useCallback(() => {
        setPreference(preference === 'dark' ? 'light' : 'dark');
    }, [preference, setPreference]);
    return {
        theme: preference,
        preference,
        isDark: preference === 'dark',
        setPreference,
        toggleTheme,
    };
}
