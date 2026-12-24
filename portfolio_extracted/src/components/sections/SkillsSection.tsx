import React from 'react';
import { SkillItem, SkillCategoryGroup } from '../../types/portfolio';

const getSkillName = (s: any): string => {
  if (!s) return '';
  if (typeof s === 'string') return s.trim();
  return (s.name || s.title || '').trim();
};

export const SkillsSection: React.FC<{ skills: SkillItem[]; skillCategories?: SkillCategoryGroup[] }> = ({ skills = [], skillCategories = [] }) => {
  // Build cohesive groups from both skillCategories and skills
  let groups: { category: string; items: any[] }[] = [];

  if (skillCategories && skillCategories.length > 0) {
    groups = skillCategories.map(cat => ({
      category: cat.category,
      items: [...(cat.items || [])]
    }));

    // If there are skills in the skills array that are not represented in the categories, append them
    if (skills && skills.length > 0) {
      const existingSkillNames = new Set(
        groups.flatMap(g => g.items.map(item => getSkillName(item).toLowerCase()))
      );

      skills.forEach(sk => {
        const name = getSkillName(sk);
        if (name && !existingSkillNames.has(name.toLowerCase())) {
          const catName = sk.category || 'Other Technologies';
          let targetGroup = groups.find(g => g.category.toLowerCase() === catName.toLowerCase());
          if (!targetGroup) {
            targetGroup = { category: catName, items: [] };
            groups.push(targetGroup);
          }
          targetGroup.items.push(sk);
          existingSkillNames.add(name.toLowerCase());
        }
      });
    }
  } else if (skills && skills.length > 0) {
    const categoryMap = new Map<string, any[]>();
    skills.forEach(s => {
      const cat = s.category || 'Other Technologies';
      if (!categoryMap.has(cat)) categoryMap.set(cat, []);
      categoryMap.get(cat)!.push(s);
    });
    groups = Array.from(categoryMap.entries()).map(([category, items]) => ({ category, items }));
  }

  // Filter out any groups that have no valid items
  const validGroups = groups.filter(g => (g.items || []).some(item => Boolean(getSkillName(item))));

  return (
    <section id="skills" className="editorial-section skills-section">
      <div className="editorial-wrap">
        <div className="skills-head">
          <div>
            <p className="eyebrow">Toolkit</p>
            <h2>Tools I reach for.</h2>
            <p className="section-lead">A working toolkit rather than a list of everything I have ever opened.</p>
          </div>
        </div>
        <div className="skills-board">
          {validGroups.map((group, i) => {
            const list = group.items || [];
            return (
              <div className="skill-group" key={group.category || i}>
                <h3>{group.category}</h3>
                <div className="skill-items">
                  {list.map((s, j) => {
                    const name = getSkillName(s);
                    if (!name) return null;
                    return <span key={s?.id || `${name}-${j}`}>{name}</span>;
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

