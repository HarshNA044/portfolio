import React, { useMemo } from 'react';
import { Monitor, Server, Database, Wrench } from 'lucide-react';
import { motion } from 'motion/react';
import { SectionHead } from '../common/SectionHead';
import { SkillItem, SkillCategoryGroup } from '../../types/portfolio';
import { SkillLogo } from '../../utils/skillLogos';

interface SkillsSectionProps {
  skills?: SkillItem[];
  skillCategories?: SkillCategoryGroup[];
  isLoading?: boolean;
}

type GroupKey = 'Frontend' | 'Backend' | 'Database' | 'Tools';

const GROUP_META: { key: GroupKey; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'Frontend', icon: Monitor },
  { key: 'Backend', icon: Server },
  { key: 'Database', icon: Database },
  { key: 'Tools', icon: Wrench },
];

const classifySkill = (name: string, category?: string): GroupKey => {
  const n = name.toLowerCase();
  const c = (category || '').toLowerCase();

  if (
    n.includes('react') ||
    n.includes('html') ||
    n.includes('css') ||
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
    n.includes('api') ||
    c.includes('ai') ||
    c.includes('machine') ||
    c.includes('programming')
  ) {
    return 'Backend';
  }

  return 'Tools';
};

export const SkillsSection: React.FC<SkillsSectionProps> = ({
  skills = [],
  skillCategories = [],
}) => {
  const { grouped, logoMap } = useMemo(() => {
    const map: Record<GroupKey, string[]> = {
      Frontend: [],
      Backend: [],
      Database: [],
      Tools: [],
    };
    const seen = new Set<string>();
    const logos = new Map<string, string>();

    const addSkill = (
      rawName: string,
      rawCategory?: string,
      logoUrl?: string,
      groupOverride?: GroupKey
    ) => {
      const name = (rawName || '').trim();
      if (!name) return;
      const lower = name.toLowerCase();
      if (logoUrl) logos.set(lower, logoUrl);
      if (seen.has(lower)) return;
      seen.add(lower);
      const group = groupOverride || classifySkill(name, rawCategory);
      map[group].push(name);
    };

    skills.forEach((sk) => addSkill(sk.name, sk.category, sk.logoUrl, sk.groupOverride));
    skillCategories.forEach((cat) => {
      (cat.items || []).forEach((item: any) => {
        if (typeof item === 'string') {
          addSkill(item, cat.category);
        } else if (item?.name) {
          addSkill(item.name, cat.category, item.logoUrl);
        }
      });
    });

    if (map.Frontend.length === 0) map.Frontend = ['React', 'TypeScript', 'HTML/CSS', 'Tailwind CSS'];
    if (map.Backend.length === 0) map.Backend = ['Python', 'FastAPI', 'Node.js', 'REST APIs'];
    if (map.Database.length === 0) map.Database = ['SQL', 'PostgreSQL'];
    if (map.Tools.length === 0) map.Tools = ['Git', 'GitHub', 'VS Code'];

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
      className="py-20 sm:py-24 bg-[#F8F9FC] dark:bg-[#090A0F] border-b border-zinc-200/90 dark:border-zinc-800/90"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <SectionHead
          kicker="Technical Stack"
          lead="Core technologies I use to design, build, and ship full-stack software."
        >
          Skills
        </SectionHead>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {GROUP_META.map(({ key, icon: Icon }, idx) => {
            const items = grouped[key];
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl p-6 bg-white dark:bg-[#101219] border border-zinc-200/90 dark:border-zinc-800/90 space-y-5 shadow-sm shadow-black/[0.02] dark:shadow-black/25"
              >
                <div className="flex items-center gap-2.5 pb-3.5 border-b border-zinc-100 dark:border-zinc-800/80">
                  <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-[#101218] dark:text-[#F4F5F8]">
                    {key}
                  </h3>
                </div>

                <ul className="space-y-2.5" aria-label={`${key} skills`}>
                  {items.map((name) => (
                    <li
                      key={name}
                      className="flex items-center gap-2.5 text-sm font-mono text-zinc-700 dark:text-zinc-300"
                    >
                      <SkillLogo
                        name={name}
                        logoUrl={logoMap.get(name.toLowerCase())}
                        className="w-4 h-4 shrink-0"
                      />
                      <span className="truncate">{name}</span>
                    </li>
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
