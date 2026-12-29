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

export const SkillsSection = ({ skills = [], skillCategories = [], skillGroups = [] }) => {
    const { grouped, groupOrder, logoMap } = useMemo(() => {
        const groupMap = new Map(); // lowercaseKey -> { label, items: [] }
        const ensureGroup = (rawLabel) => {
            const label = String(rawLabel || '').trim();
            if (!label)
                return null;
            const key = label.toLowerCase();
            if (!groupMap.has(key)) {
                groupMap.set(key, { label, items: [] });
            }
            return groupMap.get(key);
        };

        const seedOrder = Array.isArray(skillGroups) && skillGroups.length > 0
            ? skillGroups
            : GROUP_ORDER;
        seedOrder.forEach((g) => ensureGroup(g));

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
                const explicitGroup = String(groupOverride || '').trim();
                const groupLabel = explicitGroup || classifySkill(name, rawCategory);
                const bucket = ensureGroup(groupLabel);
                if (bucket) {
                    bucket.items.push(name);
                }
            });
        };

        if (Array.isArray(skills) && skills.length > 0) {
            skills.forEach((sk) => {
                if (sk?.name) {
                    addSkill(sk.name, sk.category, sk.logoUrl, sk.groupOverride);
                }
            });
        }
        else if (Array.isArray(skillCategories) && skillCategories.length > 0) {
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
        }

        const totalAdded = Array.from(groupMap.values()).reduce((sum, g) => sum + g.items.length, 0);
        if (totalAdded === 0) {
            ensureGroup('Frontend').items = ['React', 'TypeScript', 'HTML', 'CSS', 'Tailwind CSS'];
            ensureGroup('Backend').items = ['Python', 'FastAPI', 'Node.js', 'REST APIs'];
            ensureGroup('Database').items = ['SQL', 'PostgreSQL'];
            ensureGroup('Tools').items = ['Git', 'GitHub', 'VS Code'];
        }

        const orderedGroups = [];
        const groupedObj = {};
        groupMap.forEach(({ label, items }) => {
            if (items.length > 0) {
                orderedGroups.push(label);
                groupedObj[label] = items;
            }
        });

        return { grouped: groupedObj, groupOrder: orderedGroups, logoMap: logos };
    }, [skills, skillCategories, skillGroups]);

    return (
        <section
            id="skills"
            className="py-10 sm:py-14 bg-[#FAFAFA] dark:bg-[#0A0A0B]"
        >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
                <SectionHead>
                    Skills
                </SectionHead>

                <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {groupOrder.map((categoryKey, catIdx) => {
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
                                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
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
