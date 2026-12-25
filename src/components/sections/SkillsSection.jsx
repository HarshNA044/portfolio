import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { SectionHead } from '../common/SectionHead';
import { SkillLogo } from '../../utils/skillLogos';

const EASE_OUT = [0.22, 1, 0.36, 1];
const GROUP_ORDER = ['Frontend', 'Backend', 'Database', 'Tools'];

const SKILL_ALIASES = {
    'react 18': 'React',
    'react.js': 'React',
    'reactjs': 'React',
    'html5': 'HTML',
    'css3': 'CSS',
    'js': 'JavaScript',
    'ts': 'TypeScript',
    'tailwind': 'Tailwind CSS',
    'nodejs': 'Node.js',
    'postgres': 'PostgreSQL',
    'rest api': 'REST APIs',
    'scikit learn': 'Scikit-learn',
};

const canonicalizeSkillName = (rawName) => {
    const trimmed = String(rawName || '').trim();
    if (!trimmed)
        return '';
    const key = trimmed.toLowerCase().replace(/\s+/g, ' ');
    return SKILL_ALIASES[key] || trimmed;
};

const splitCompoundSkill = (rawName) => {
    const cleaned = String(rawName || '').trim();
    if (!cleaned)
        return [];
    // Split slash-grouped web stacks like "HTML/CSS/JavaScript" into separate chips
    if (/^[A-Za-z0-9.+#-]+\s*\/\s*[A-Za-z0-9.+#-]+(\s*\/\s*[A-Za-z0-9.+#-]+)*$/.test(cleaned) && !/^ci\/cd$/i.test(cleaned) && !/^ai\/ml$/i.test(cleaned)) {
        return cleaned.split('/').map((part) => part.trim()).filter(Boolean);
    }
    return [cleaned];
};

const classifySkill = (name, category) => {
    const n = name.toLowerCase();
    const c = (category || '').toLowerCase();
    if (
        n === 'html' ||
        n === 'css' ||
        n.includes('react') ||
        n.includes('tailwind') ||
        n.includes('javascript') ||
        n.includes('typescript') ||
        n.includes('next') ||
        n.includes('vite') ||
        n.includes('figma')
    ) {
        return 'Frontend';
    }
    if (
        n.includes('sql') ||
        n.includes('postgres') ||
        n.includes('mongo') ||
        n.includes('mysql') ||
        n.includes('redis') ||
        n.includes('firebase') ||
        n.includes('firestore') ||
        n.includes('supabase') ||
        c.includes('database')
    ) {
        return 'Database';
    }
    if (
        n.includes('python') ||
        n.includes('fastapi') ||
        n.includes('node') ||
        n.includes('express') ||
        n.includes('c++') ||
        n.includes('langchain') ||
        n.includes('scikit') ||
        n.includes('opencv') ||
        n.includes('numpy') ||
        n.includes('pandas') ||
        n.includes('matplotlib') ||
        n.includes('seaborn') ||
        n.includes('api') ||
        c.includes('ai') ||
        c.includes('machine') ||
        c.includes('programming')
    ) {
        return 'Backend';
    }
    return 'Tools';
};

export const SkillsSection = ({ skills = [], skillCategories = [] }) => {
    const { grouped, logoMap } = useMemo(() => {
        const map = {
            Frontend: [],
            Backend: [],
            Database: [],
            Tools: [],
        };
        const seen = new Set();
        const logos = new Map();

        const addSkill = (rawName, rawCategory, logoUrl, groupOverride) => {
            const parts = splitCompoundSkill(rawName);
            parts.forEach((part) => {
                const name = canonicalizeSkillName(part);
                if (!name)
                    return;
                const dedupeKey = name.toLowerCase();
                if (logoUrl && !logos.has(dedupeKey)) {
                    logos.set(dedupeKey, logoUrl);
                }
                if (seen.has(dedupeKey))
                    return;
                seen.add(dedupeKey);
                const group = groupOverride || classifySkill(name, rawCategory);
                map[group].push(name);
            });
        };

        skills.forEach((sk) => addSkill(sk.name, sk.category, sk.logoUrl, sk.groupOverride));
        skillCategories.forEach((cat) => {
            (cat.items || []).forEach((item) => {
                if (typeof item === 'string') {
                    addSkill(item, cat.category);
                }
                else if (item?.name) {
                    addSkill(item.name, cat.category, item.logoUrl);
                }
            });
        });

        if (map.Frontend.length === 0)
            map.Frontend = ['React', 'TypeScript', 'HTML', 'CSS', 'Tailwind CSS'];
        if (map.Backend.length === 0)
            map.Backend = ['Python', 'FastAPI', 'Node.js', 'REST APIs'];
        if (map.Database.length === 0)
            map.Database = ['SQL', 'PostgreSQL'];
        if (map.Tools.length === 0)
            map.Tools = ['Git', 'GitHub', 'VS Code'];

        if (!map.Frontend.some((s) => s.toLowerCase().includes('typescript'))) {
            map.Frontend.push('TypeScript');
        }
        if (!map.Frontend.some((s) => s.toLowerCase().includes('tailwind'))) {
            map.Frontend.push('Tailwind CSS');
        }
        if (!map.Database.some((s) => s.toLowerCase().includes('postgres'))) {
            map.Database.push('PostgreSQL');
        }
        if (!map.Tools.some((s) => s.toLowerCase() === 'git')) {
            map.Tools.unshift('Git');
        }

        return { grouped: map, logoMap: logos };
    }, [skills, skillCategories]);

    return (
        <section
            id="skills"
            className="py-20 sm:py-28 bg-[#FAFAFA] dark:bg-[#0A0A0B] border-b border-zinc-200 dark:border-zinc-800"
        >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
                <SectionHead>
                    Skills
                </SectionHead>

                <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-b border-zinc-200 dark:border-zinc-800">
                    {GROUP_ORDER.map((categoryKey, catIdx) => {
                        const items = grouped[categoryKey];
                        if (!items || items.length === 0)
                            return null;
                        return (
                            <motion.div
                                key={categoryKey}
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.25 }}
                                transition={{
                                    duration: 0.28,
                                    delay: catIdx * 0.05,
                                    ease: EASE_OUT,
                                }}
                                className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                            >
                                <div className="md:col-span-3 flex items-baseline justify-between md:justify-start gap-3">
                                    <h3 className="font-display text-base font-semibold text-[#111113] dark:text-[#F4F4F5]">
                                        {categoryKey}
                                    </h3>
                                    <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500 tabular-nums">
                                        {items.length}
                                    </span>
                                </div>

                                <ul
                                    className="md:col-span-9 flex flex-wrap gap-2"
                                    aria-label={`${categoryKey} skills`}
                                >
                                    {items.map((name, itemIdx) => (
                                        <motion.li
                                            key={name}
                                            initial={{ opacity: 0 }}
                                            whileInView={{ opacity: 1 }}
                                            viewport={{ once: true, amount: 0.25 }}
                                            transition={{
                                                duration: 0.22,
                                                delay: catIdx * 0.05 + Math.min(itemIdx * 0.02, 0.16),
                                                ease: EASE_OUT,
                                            }}
                                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 text-[13px] font-medium text-[#111113] dark:text-[#F4F4F5]"
                                        >
                                            <SkillLogo
                                                name={name}
                                                logoUrl={logoMap.get(name.toLowerCase())}
                                                className="w-3.5 h-3.5 shrink-0"
                                            />
                                            <span>{name}</span>
                                        </motion.li>
                                    ))}
                                </ul>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};
