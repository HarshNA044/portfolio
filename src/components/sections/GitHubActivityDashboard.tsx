import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Github,
  BookOpen,
  Flame,
  Star,
  GitFork,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { PersonalProfile } from '../../types/portfolio';
import { api } from '../../services/api';

interface GitHubActivityDashboardProps {
  profile: PersonalProfile;
  embedded?: boolean;
}

interface GitHubUserData {
  login: string;
  name: string;
  avatarUrl: string;
  bio: string;
  location: string;
  publicRepos: number;
  followers: number;
  following: number;
  htmlUrl: string;
}

interface GitHubStats {
  totalRepos: number;
  totalStars: number;
  totalForks: number;
  totalCommitsLastYear: number;
  topLanguage: string;
}

interface LanguageItem {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

interface GitHubActivityResponse {
  user: GitHubUserData;
  stats: GitHubStats;
  languages: LanguageItem[];
  contributions: {
    totalLastYear: number;
    days: ContributionDay[];
  };
}

const extractGitHubUsername = (value?: string): string => {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  const ghUrlMatch = trimmed.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9-]+)(?:[/?#]|$)/i);
  if (ghUrlMatch && ghUrlMatch[1]) {
    const candidate = ghUrlMatch[1];
    if (!['users', 'orgs', 'topics', 'explore', 'settings', 'marketplace'].includes(candidate.toLowerCase())) {
      return candidate;
    }
  }

  if (!trimmed.includes('/') && !trimmed.includes('://')) {
    return trimmed.replace(/^@/, '');
  }

  return '';
};

export const GitHubActivityDashboard: React.FC<GitHubActivityDashboardProps> = ({
  profile,
  embedded = false,
}) => {
  const defaultUsername = useMemo(() => {
    const direct = extractGitHubUsername(profile?.githubUsername);
    if (direct) return direct;

    const ghLink = profile?.socialLinks?.find((s) => s.platform?.toLowerCase() === 'github')?.url;
    const fromLinks = extractGitHubUsername(ghLink);
    if (fromLinks) return fromLinks;

    const fromSocials = extractGitHubUsername(profile?.socials?.github);
    if (fromSocials) return fromSocials;

    return 'HarshNA044';
  }, [profile]);

  const [username, setUsername] = useState<string>(defaultUsername);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<GitHubActivityResponse | null>(null);

  const [heatmapView, setHeatmapView] = useState<'current-month' | '12-months'>('12-months');
  const heatmapScrollRef = useRef<HTMLDivElement | null>(null);

  const [hoveredLanguage, setHoveredLanguage] = useState<LanguageItem | null>(null);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);

  useEffect(() => {
    if (defaultUsername && defaultUsername !== username) {
      setUsername(defaultUsername);
    }
  }, [defaultUsername, username]);

  const loadActivity = useCallback(async (userToFetch: string) => {
    if (!userToFetch.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await api.fetchGitHubActivity(userToFetch);
      if (res && res.success) {
        setData({
          user: res.user,
          stats: res.stats || {
            totalRepos: res.user?.publicRepos || 0,
            totalStars: 0,
            totalForks: 0,
            totalCommitsLastYear: res.contributions?.totalLastYear || 0,
            topLanguage: res.languages?.[0]?.name || '',
          },
          languages: res.languages || [],
          contributions: res.contributions || { totalLastYear: 0, days: [] },
        });
      } else {
        setError(res?.error || 'Failed to load GitHub activity');
      }
    } catch (err: any) {
      setError(err?.message || 'Network error fetching GitHub activity');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivity(username);
  }, [username, loadActivity]);

  useEffect(() => {
    if (heatmapView === '12-months' && heatmapScrollRef.current) {
      heatmapScrollRef.current.scrollLeft = 0;
    }
  }, [heatmapView, data]);

  const topLanguages = useMemo(() => {
    if (!data?.languages || data.languages.length === 0) return [];
    return data.languages.slice(0, 4);
  }, [data?.languages]);

  const currentMonthInfo = useMemo(() => {
    if (!data?.contributions?.days || data.contributions.days.length === 0) {
      return { days: [], monthName: '', totalCount: 0, activeDays: 0, weeks: [] };
    }
    const allDays = data.contributions.days;
    const lastDay = allDays[allDays.length - 1];
    const refDate = lastDay?.date ? new Date(lastDay.date) : new Date();
    const targetYear = refDate.getFullYear();
    const targetMonth = refDate.getMonth();

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];
    const monthName = `${monthNames[targetMonth]} ${targetYear}`;

    const targetPrefix = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}`;
    const daysInMonth = allDays.filter((d) => d.date && d.date.startsWith(targetPrefix));

    const totalCount = daysInMonth.reduce((acc, d) => acc + (d.count || 0), 0);
    const activeDays = daysInMonth.filter((d) => (d.count || 0) > 0).length;

    const firstDayDate = daysInMonth[0]?.date
      ? new Date(daysInMonth[0].date)
      : new Date(targetYear, targetMonth, 1);
    const dayOfWeek = (firstDayDate.getDay() + 6) % 7;

    const weeks: (ContributionDay | null)[][] = [];
    let curWeek: (ContributionDay | null)[] = [];

    for (let i = 0; i < dayOfWeek; i++) {
      curWeek.push(null);
    }

    daysInMonth.forEach((d) => {
      curWeek.push(d);
      if (curWeek.length === 7) {
        weeks.push(curWeek);
        curWeek = [];
      }
    });

    if (curWeek.length > 0) {
      while (curWeek.length < 7) {
        curWeek.push(null);
      }
      weeks.push(curWeek);
    }

    return {
      days: daysInMonth,
      monthName,
      totalCount,
      activeDays,
      weeks,
    };
  }, [data?.contributions?.days]);

  const parseLocalDate = (dateStr: string): Date => {
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return new Date(dateStr);
    return new Date(y, m - 1, d);
  };

  const {
    weeks: yearWeeks,
    monthHeaders: yearMonthHeaders,
    calendarYear,
    calendarTotal,
  } = useMemo(() => {
    const allDays = data?.contributions?.days || [];
    const lookup = new Map<string, ContributionDay>();
    allDays.forEach((d) => {
      if (d?.date) lookup.set(d.date, d);
    });

    const latestDate = allDays.length > 0 ? parseLocalDate(allDays[allDays.length - 1].date) : new Date();
    const targetYear = isNaN(latestDate.getTime()) ? new Date().getFullYear() : latestDate.getFullYear();

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const weekColumns: (ContributionDay | null)[][] = [];
    let currentWeek: (ContributionDay | null)[] = [];

    const jan1 = new Date(targetYear, 0, 1);
    const dec31 = new Date(targetYear, 11, 31);
    const startDayOfWeek = jan1.getDay(); // 0 = Sun ... 6 = Sat

    for (let i = 0; i < startDayOfWeek; i++) {
      currentWeek.push(null);
    }

    const headers: { label: string; colIndex: number }[] = [];
    let total = 0;

    for (let dt = new Date(jan1); dt <= dec31; dt.setDate(dt.getDate() + 1)) {
      const y = dt.getFullYear();
      const m = dt.getMonth();
      const d = dt.getDate();
      const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

      if (d === 1) {
        headers.push({ label: monthNames[m], colIndex: weekColumns.length });
      }

      const dayEntry = lookup.get(iso) || { date: iso, count: 0, level: 0 };
      total += dayEntry.count || 0;
      currentWeek.push(dayEntry);

      if (currentWeek.length === 7) {
        weekColumns.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weekColumns.push(currentWeek);
    }

    return {
      weeks: weekColumns,
      monthHeaders: headers,
      calendarYear: targetYear,
      calendarTotal: total,
    };
  }, [data?.contributions?.days]);

  const LANG_PALETTE = ['#3B82F6', '#60A5FA', '#93C5FD', '#71717A'];

  const getCellColor = (level: number, count: number) => {
    if (!count || level === 0) {
      return 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600';
    }
    switch (level) {
      case 1:
        return 'bg-blue-200 dark:bg-blue-950 border-blue-300 dark:border-blue-900 hover:border-blue-500';
      case 2:
        return 'bg-blue-400 dark:bg-blue-800 border-blue-500 dark:border-blue-700 hover:border-blue-400';
      case 3:
        return 'bg-blue-500 dark:bg-blue-600 border-blue-600 dark:border-blue-500 hover:border-blue-400';
      case 4:
      default:
        return 'bg-blue-700 dark:bg-blue-400 border-blue-800 dark:border-blue-300';
    }
  };

  const formatDateDisplay = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className={embedded ? 'h-full' : 'mt-8 w-full'}>
      <div className="h-full rounded-2xl surface-card p-5 sm:p-6 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/25 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
              <Github className="w-4 h-4" />
            </div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-base font-bold text-zinc-900 dark:text-zinc-100 tracking-tight font-display">
                GitHub Activity
              </span>
              <span className="text-xs font-mono text-blue-600 dark:text-blue-400">
                @{username}
              </span>
            </div>
          </div>

          <a
            href={data?.user?.htmlUrl || `https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500/50 dark:hover:border-blue-500/50 text-zinc-800 dark:text-zinc-200 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span>Profile</span>
            <ExternalLink className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          </a>
        </div>

        {/* Loading Shimmer Skeleton */}
        {loading && !data && (
          <div className="py-5 space-y-3" role="status" aria-label="Loading GitHub activity">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="h-16 rounded-xl skeleton-box" />
              <div className="h-16 rounded-xl skeleton-box" />
              <div className="h-16 rounded-xl skeleton-box" />
              <div className="h-16 rounded-xl skeleton-box" />
            </div>
            <div className="h-14 rounded-xl skeleton-box" />
            <div className="h-32 rounded-xl skeleton-box" />
          </div>
        )}

        {/* Error State */}
        {error && !data && (
          <div className="py-6 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
              <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => loadActivity(username)}
              className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 text-zinc-900 dark:text-zinc-100 font-medium transition-colors cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Main Content */}
        {data && (
          <div className="space-y-4 pt-4">
            {/* 4 Metric Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-lg font-bold font-display text-zinc-900 dark:text-zinc-100 tabular-nums leading-tight truncate">
                    {data.stats.totalCommitsLastYear.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium truncate">
                    Contributions
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-lg font-bold font-display text-zinc-900 dark:text-zinc-100 tabular-nums leading-tight truncate">
                    {data.user?.publicRepos || data.stats.totalRepos}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium truncate">
                    Repositories
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-lg font-bold font-display text-zinc-900 dark:text-zinc-100 tabular-nums leading-tight truncate">
                    {data.stats.totalStars}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium truncate">
                    Stars
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 flex items-center justify-center shrink-0">
                  <GitFork className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-lg font-bold font-display text-zinc-900 dark:text-zinc-100 tabular-nums leading-tight truncate">
                    {data.stats.totalForks}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium truncate">
                    Forks
                  </div>
                </div>
              </div>
            </div>

            {/* Language Distribution */}
            {topLanguages.length > 0 && (
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                    Language Distribution
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400 font-mono text-[11px]">
                    {hoveredLanguage ? (
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">
                        {hoveredLanguage.name}: {hoveredLanguage.percentage}% ({hoveredLanguage.count} repo{hoveredLanguage.count === 1 ? '' : 's'})
                      </span>
                    ) : (
                      <span>
                        Top: <strong className="text-zinc-900 dark:text-zinc-100">{data.stats.topLanguage || topLanguages[0].name}</strong>
                      </span>
                    )}
                  </span>
                </div>

                <div className="h-2 w-full rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-800 flex gap-0.5">
                  {topLanguages.map((lang, idx) => {
                    const isHovered = hoveredLanguage?.name === lang.name;
                    const barColor = LANG_PALETTE[idx % LANG_PALETTE.length];
                    return (
                      <div
                        key={idx}
                        style={{
                          width: `${Math.max(lang.percentage, 5)}%`,
                          backgroundColor: barColor,
                        }}
                        onMouseEnter={() => setHoveredLanguage(lang)}
                        onMouseLeave={() => setHoveredLanguage(null)}
                        className={`h-full transition-opacity duration-150 cursor-pointer ${
                          isHovered ? 'opacity-100' : 'opacity-90 hover:opacity-100'
                        }`}
                        title={`${lang.name}: ${lang.percentage}%`}
                      />
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  {topLanguages.map((lang, idx) => {
                    const isHovered = hoveredLanguage?.name === lang.name;
                    const dotColor = LANG_PALETTE[idx % LANG_PALETTE.length];
                    return (
                      <button
                        key={idx}
                        type="button"
                        onMouseEnter={() => setHoveredLanguage(lang)}
                        onMouseLeave={() => setHoveredLanguage(null)}
                        className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isHovered
                            ? 'text-zinc-950 dark:text-white font-semibold'
                            : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: dotColor }}
                        />
                        <span>{lang.name}</span>
                        <span className="text-zinc-500 dark:text-zinc-400 font-mono text-[11px]">
                          {lang.percentage}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Contribution Heatmap */}
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-zinc-900 dark:text-zinc-100 font-medium">
                  Contribution Heatmap
                </span>

                <div className="inline-flex items-center p-0.5 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setHeatmapView('12-months')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      heatmapView === '12-months'
                        ? 'bg-blue-600 dark:bg-blue-500 text-white font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    12 Months
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeatmapView('current-month')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      heatmapView === 'current-month'
                        ? 'bg-blue-600 dark:bg-blue-500 text-white font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    Current Month
                  </button>
                </div>
              </div>

              <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                {hoveredDay ? (
                  <span className="text-blue-600 dark:text-blue-400 font-semibold">
                    {hoveredDay.count} contribution{hoveredDay.count === 1 ? '' : 's'} on {formatDateDisplay(hoveredDay.date)}
                  </span>
                ) : heatmapView === 'current-month' ? (
                  <span>
                    {currentMonthInfo.monthName}: <strong className="text-zinc-900 dark:text-zinc-100">{currentMonthInfo.totalCount}</strong> contributions · {currentMonthInfo.activeDays} active day{currentMonthInfo.activeDays === 1 ? '' : 's'}
                  </span>
                ) : (
                  <span>
                    {calendarTotal.toLocaleString()} contributions in {calendarYear} (Jan – Dec)
                  </span>
                )}
              </div>

              {heatmapView === 'current-month' && (
                <div className="space-y-1.5 pt-0.5">
                  <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center text-[10px] font-mono text-zinc-500 dark:text-zinc-400 select-none pb-0.5">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>

                  <div className="space-y-1 sm:space-y-1.5">
                    {currentMonthInfo.weeks.map((week, wIdx) => (
                      <div key={wIdx} className="grid grid-cols-7 gap-1 sm:gap-1.5">
                        {week.map((day, dIdx) => {
                          if (!day) {
                            return (
                              <div
                                key={`empty-${wIdx}-${dIdx}`}
                                className="h-8 rounded-md bg-transparent"
                              />
                            );
                          }

                          const dayNumber = day.date.split('-')[2];
                          const isHovered = hoveredDay?.date === day.date;
                          const hasActivity = (day.count || 0) > 0;

                          return (
                            <div
                              key={day.date}
                              onMouseEnter={() => setHoveredDay(day)}
                              onMouseLeave={() => setHoveredDay(null)}
                              className={`h-8 rounded-md border flex flex-col items-center justify-center transition-colors duration-150 cursor-pointer ${getCellColor(
                                day.level,
                                day.count
                              )} ${isHovered ? 'ring-1 ring-zinc-900 dark:ring-white' : ''}`}
                              title={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${day.date}`}
                            >
                              <span
                                className={`text-[10px] font-mono leading-none ${
                                  hasActivity
                                    ? day.level >= 4
                                      ? 'text-white dark:text-zinc-950 font-bold'
                                      : day.level >= 2
                                      ? 'text-white font-semibold'
                                      : 'text-zinc-900 dark:text-blue-200 font-semibold'
                                    : 'text-zinc-500 dark:text-zinc-400'
                                }`}
                              >
                                {parseInt(dayNumber, 10)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {heatmapView === '12-months' && (
                <div
                  ref={heatmapScrollRef}
                  className="overflow-x-auto pb-1 scrollbar-none"
                >
                  <div className="inline-block min-w-full">
                    <div className="relative flex text-[9px] font-mono text-zinc-500 dark:text-zinc-400 mb-1 ml-5 h-3.5">
                      {yearMonthHeaders.map((m) => (
                        <span
                          key={m.label}
                          style={{ left: `${m.colIndex * 14}px` }}
                          className="absolute top-0 whitespace-nowrap"
                        >
                          {m.label}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="flex flex-col gap-1 text-[8px] font-mono text-zinc-500 dark:text-zinc-400 pr-1 leading-none select-none w-3.5">
                        <span className="h-2.5 flex items-center opacity-0">S</span>
                        <span className="h-2.5 flex items-center">M</span>
                        <span className="h-2.5 flex items-center opacity-0">T</span>
                        <span className="h-2.5 flex items-center">W</span>
                        <span className="h-2.5 flex items-center opacity-0">T</span>
                        <span className="h-2.5 flex items-center">F</span>
                        <span className="h-2.5 flex items-center opacity-0">S</span>
                      </div>

                      <div className="flex gap-1">
                        {yearWeeks.map((week, wIdx) => (
                          <div key={wIdx} className="flex flex-col gap-1">
                            {week.map((day, dIdx) => {
                              if (!day) {
                                return (
                                  <div
                                    key={`empty-${wIdx}-${dIdx}`}
                                    className="w-2.5 h-2.5 rounded-[2px] opacity-0"
                                  />
                                );
                              }

                              const isHovered = hoveredDay?.date === day.date;
                              return (
                                <div
                                  key={day.date}
                                  onMouseEnter={() => setHoveredDay(day)}
                                  onMouseLeave={() => setHoveredDay(null)}
                                  className={`w-2.5 h-2.5 rounded-[2px] border transition-colors duration-100 cursor-pointer ${getCellColor(
                                    day.level,
                                    day.count
                                  )} ${isHovered ? 'ring-1 ring-zinc-900 dark:ring-white' : ''}`}
                                  title={`${day.count} contribution${day.count === 1 ? '' : 's'} on ${day.date}`}
                                />
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800 text-[10px] text-zinc-500 dark:text-zinc-400">
                <span>
                  {heatmapView === 'current-month'
                    ? currentMonthInfo.monthName
                    : `Jan – Dec ${calendarYear}`}
                </span>
                <div className="flex items-center gap-1">
                  <span>Less</span>
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800" title="0 contributions" />
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-blue-200 dark:bg-blue-950 border border-blue-300 dark:border-blue-900" title="Low" />
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-blue-400 dark:bg-blue-800 border border-blue-500 dark:border-blue-700" title="Medium" />
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-blue-500 dark:bg-blue-600 border border-blue-600 dark:border-blue-500" title="High" />
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-blue-700 dark:bg-blue-400 border border-blue-800 dark:border-blue-300" title="Peak" />
                  <span>More</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
