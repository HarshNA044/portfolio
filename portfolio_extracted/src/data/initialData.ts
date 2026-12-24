import { FullPortfolioData } from '../types/portfolio';

export const INITIAL_PORTFOLIO_DATA: FullPortfolioData = {
  profile: {
    name: 'Your Name',
    title: 'Computer Science Student',
    headline: 'Computer Science Student',
    bio: "I'm a computer science student who enjoys turning ideas into working software. Outside of coursework, I contribute to open source and build side projects to learn new tools.\n\nI care about clean code, fast feedback loops, and shipping things people actually use.",
    shortIntro: 'I build web apps and explore machine learning. Currently looking for internships.',
    email: 'you@example.com',
    phone: '',
    location: '',
    currentEducation: '',
    university: '',
    status: 'Open to opportunities',
    tagline: 'I build web apps and explore machine learning. Currently looking for internships.',
    about: "I'm a computer science student who enjoys turning ideas into working software. Outside of coursework, I contribute to open source and build side projects to learn new tools.\n\nI care about clean code, fast feedback loops, and shipping things people actually use.",
    careerInterests: [],
    technicalInterests: [],
    personalHighlights: [],
    avatarUrl: '',
    availableForHire: true,
    socialLinks: [],
    socials: {
      github: '',
      linkedin: '',
      twitter: '',
      website: ''
    },
    stats: [
      { num: '10+', label: 'Projects shipped' },
      { num: '3', label: 'Hackathons' },
      { num: '2', label: 'Internships' }
    ]
  },

  stats: [
    { num: '10+', label: 'Projects shipped' },
    { num: '3', label: 'Hackathons' },
    { num: '2', label: 'Internships' }
  ],

  education: [],
  skills: [
    { id: 'sk-1', name: 'JavaScript', category: 'Programming Languages' },
    { id: 'sk-2', name: 'Python', category: 'Programming Languages' },
    { id: 'sk-3', name: 'Java', category: 'Programming Languages' },
    { id: 'sk-4', name: 'React', category: 'Web Development' },
    { id: 'sk-5', name: 'Node.js', category: 'Web Development' },
    { id: 'sk-6', name: 'Git', category: 'Developer Tools' },
    { id: 'sk-7', name: 'Docker', category: 'Developer Tools' }
  ],
  skillCategories: [
    { category: 'Languages', items: ['JavaScript', 'Python', 'Java'] },
    { category: 'Frameworks', items: ['React', 'Node.js'] },
    { category: 'Tools', items: ['Git', 'Docker'] }
  ],
  experience: [],
  projects: [],
  certifications: [],
  achievements: [],
  hackathons: [],
  activities: [],

  theme: {
    primary: '#c7f34a',
    accent: '#8fb5ff',
    navMode: 'dark'
  },

  resume: {
    pdfUrl: '',
    lastUpdated: '',
    fileSize: ''
  },
  resumes: [],
  media: [],

  contactSubmissions: [],

  settings: {
    themeMode: 'dark',
    accentColor: 'blue',
    portfolioName: 'Portfolio',
    seoTitle: 'Developer Portfolio',
    seoDescription: 'Professional developer portfolio and resume showcase',
    sectionVisibility: {
      hero: true,
      about: true,
      education: true,
      skills: true,
      experience: true,
      projects: true,
      certifications: true,
      achievements: true,
      hackathons: true,
      activities: true,
      resume: true,
      contact: true
    },
    sectionOrder: [
      'hero',
      'about',
      'experience',
      'education',
      'projects',
      'skills',
      'certifications',
      'resume',
      'contact'
    ],
    lastPublishedAt: new Date().toISOString()
  }
};
