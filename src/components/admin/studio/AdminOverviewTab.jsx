import React from 'react';
import { User, UserCircle, FolderGit2, Cpu, Trophy, Award, Briefcase, FileText, Settings, ArrowUpRight, ExternalLink, CheckCircle2, EyeOff, } from 'lucide-react';
import { SectionCard, TabHeader, SecondaryButton } from './ui';
export const AdminOverviewTab = ({ data, onNavigate, onExit, }) => {
    const cmsProjects = data.projects || [];
    const featuredCount = cmsProjects.filter((p) => p.featured).length;
    const activeResume = (data.resumes || []).find((r) => r.isActive);
    const skillsCount = (data.skills || []).length;
    const expCount = (data.experience || []).length;
    const eduCount = (data.education || []).length;
    const vis = data.settings?.sectionVisibility;
    const sectionFlags = [
        { label: 'Hero', on: vis?.hero !== false },
        { label: 'Featured Projects', on: vis?.projects !== false },
        { label: 'Skills', on: vis?.skills !== false },
        { label: 'Achievements', on: vis?.achievements !== false },
        { label: 'Certifications', on: vis?.certifications !== false },
        { label: 'About', on: vis?.about !== false },
        { label: 'Experience', on: vis?.experience !== false },
        { label: 'GitHub Activity', on: vis?.githubActivity !== false },
        { label: 'Contact & Footer', on: vis?.contact !== false },
    ];
    const stats = [
        {
            label: 'Published Projects',
            value: cmsProjects.length,
            meta: `${featuredCount} featured on Home`,
            tab: 'projects',
            icon: FolderGit2,
        },
        {
            label: 'Skills Indexed',
            value: skillsCount,
            meta: `${(data.skillCategories || []).length} categories`,
            tab: 'skills',
            icon: Cpu,
        },
        {
            label: 'Experience Roles',
            value: expCount,
            meta: `${eduCount} education in About`,
            tab: 'timeline',
            icon: Briefcase,
        },
        {
            label: 'Resume Versions',
            value: (data.resumes || []).length,
            meta: activeResume ? `Active: ${activeResume.fileName}` : 'No active PDF',
            tab: 'resume',
            icon: FileText,
        },
    ];
    const quickActions = [
        {
            tab: 'profile',
            title: 'Hero & Code Card',
            desc: 'Edit headline, focus areas, GitHub handle, openToWork flag, and social links.',
            icon: User,
        },
        {
            tab: 'projects',
            title: 'Projects & Case Studies',
            desc: 'Manage cover images, Bento featured slot, screenshots, code blocks, and full post sections.',
            icon: FolderGit2,
        },
        {
            tab: 'skills',
            title: 'Skills & Logos',
            desc: 'Add presets or custom skills, upload SVG/PNG icons, and map Home Frontend/Backend/Database/Tools groups.',
            icon: Cpu,
        },
        {
            tab: 'achievements',
            title: 'Achievements',
            desc: 'Manage honors, competition results, and awards fetched from your resume.',
            icon: Trophy,
        },
        {
            tab: 'certifications',
            title: 'Certifications',
            desc: 'Manage courses, certifications, and skill badges in their own Home section.',
            icon: Award,
        },
        {
            tab: 'about',
            title: 'About & Education',
            desc: 'Edit your introduction paragraph, role, focus, and education details shown in About.',
            icon: UserCircle,
        },
        {
            tab: 'timeline',
            title: 'Experience Timeline',
            desc: 'Update the standalone scroll-linked career timeline, org logos, dates, and highlight bullets.',
            icon: Briefcase,
        },
        {
            tab: 'resume',
            title: 'Resume & AI Import',
            desc: 'Upload your active downloadable PDF or parse a resume to review and merge updates.',
            icon: FileText,
        },
        {
            tab: 'settings',
            title: 'Site & Section Settings',
            desc: 'Brand wordmark, SEO meta tags, section visibility toggles, backups, and password.',
            icon: Settings,
        },
    ];
    return (<div className="space-y-6">
      <TabHeader kicker="Studio Overview" title={`Welcome back, ${data.profile?.name?.split(' ')[0] || 'Harsh'}`} description="Edit your portfolio below and click Save when you are ready to publish changes to the live site." action={<SecondaryButton onClick={onExit}>
            <ExternalLink className="w-4 h-4"/>
            <span>View Live Site</span>
          </SecondaryButton>}/>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
            const Icon = stat.icon;
            return (<button key={stat.label} type="button" onClick={() => onNavigate(stat.tab)} className="group text-left rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#101219] p-5 hover:border-blue-500/50 transition-colors cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <span className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Icon className="w-4 h-4"/>
                </span>
                <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"/>
              </div>
              <div className="font-display text-3xl font-bold tracking-tight text-[#101218] dark:text-[#F4F5F8]">
                {stat.value}
              </div>
              <div className="text-[13.5px] font-medium text-zinc-700 dark:text-zinc-300 mt-1">
                {stat.label}
              </div>
              <div className="font-mono text-[11.5px] text-zinc-500 mt-1 truncate">
                {stat.meta}
              </div>
            </button>);
        })}
      </div>

      {/* Quick Jump Grid */}
      <SectionCard title="Content Modules" description="Jump straight into any section of your portfolio.">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (<button key={item.tab} type="button" onClick={() => onNavigate(item.tab)} className="group text-left p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/60 dark:bg-[#141722] hover:border-blue-500/50 hover:bg-white dark:hover:bg-[#171B28] transition-colors cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400"/>
                    <span className="font-display text-[14.5px] font-semibold text-[#101218] dark:text-[#F4F5F8]">
                      {item.title}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-blue-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/>
                </div>
                <p className="text-[12.5px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </button>);
        })}
        </div>
      </SectionCard>

      {/* Active Home Sections */}
      <SectionCard title="Home Page Section Visibility" description="Quick snapshot of which sections are currently visible on your Home page." action={<SecondaryButton onClick={() => onNavigate('settings')}>
            Configure
          </SecondaryButton>}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {sectionFlags.map((flag) => (<div key={flag.label} className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-[12.5px] font-medium ${flag.on
                ? 'border-emerald-500/25 bg-emerald-500/8 text-emerald-700 dark:text-emerald-400'
                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141722] text-zinc-400 line-through'}`}>
              {flag.on ? (<CheckCircle2 className="w-3.5 h-3.5 shrink-0"/>) : (<EyeOff className="w-3.5 h-3.5 shrink-0"/>)}
              <span className="truncate">{flag.label}</span>
            </div>))}
        </div>
      </SectionCard>
    </div>);
};
