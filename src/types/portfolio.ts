export interface HighlightStat {
  num: string;
  label: string;
}

export interface SkillCategoryGroup {
  category: string;
  items: string[];
}

export interface ThemeConfig {
  primary: string;
  accent: string;
  navMode?: 'dark' | 'light';
}

export interface SocialLink {
  id: string;
  platform: 'github' | 'linkedin' | 'email' | 'twitter' | 'website' | 'leetcode' | 'kaggle' | 'other';
  label: string;
  url: string;
  iconName?: string;
}

export interface PersonalProfile {
  name: string;
  title: string;
  headline: string;
  bio: string;
  shortIntro: string;
  email: string;
  phone?: string;
  location: string;
  currentEducation: string;
  university?: string;
  status?: string;
  tagline?: string;
  about?: string;
  careerInterests: string[];
  technicalInterests: string[];
  personalHighlights: string[];
  avatarUrl: string;
  bannerUrl?: string;
  availableForHire: boolean;
  focus?: string;
  githubUsername?: string;
  socialLinks: SocialLink[];
  socials?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
  stats?: HighlightStat[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string; // e.g. "2025" or "Present"
  grade?: string; // GPA or percentage
  location: string;
  description?: string;
  logoUrl?: string;
  relevantCoursework?: string[];
  order: number;
  level?: 'School' | 'Graduation' | 'Post Graduation' | 'PhD' | string;
}

export type SkillCategory = 
  | 'Programming Languages' 
  | 'Web Development' 
  | 'AI / Machine Learning' 
  | 'Databases' 
  | 'Cloud & DevOps' 
  | 'Developer Tools' 
  | 'Core CS & Systems' 
  | 'Other Technologies';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency?: 'Familiar' | 'Proficient' | 'Advanced' | 'Expert';
  yearsExperience?: string;
  iconName?: string;
  logoUrl?: string;
  groupOverride?: 'Frontend' | 'Backend' | 'Database' | 'Tools';
  featured?: boolean;
  order?: number;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  startDate: string;
  endDate: string; // or "Present"
  location: string;
  employmentType?: 'Full-time' | 'Internship' | 'Part-time' | 'Research' | 'Contract' | 'Full-time Internship' | string;
  description: string;
  responsibilities: string[];
  achievements?: string[];
  logoUrl?: string;
  relevantLinks?: { label: string; url: string }[];
  technologies: string[];
  order: number;
  visible: boolean;
}

export interface ProjectItem {
  id: string;
  slug?: string;
  title: string;
  tagline?: string;
  category: string;
  shortDescription: string;
  detailedDescription: string;
  thumbnailUrl: string;
  coverAlt?: string;
  images: string[];
  screenshots?: { src: string; alt: string; caption?: string }[];
  sections?: {
    id: string;
    title: string;
    blocks: Array<
      | { type: 'heading'; level: 2 | 3; text: string }
      | { type: 'paragraph'; text: string }
      | { type: 'list'; ordered?: boolean; items: string[] }
      | { type: 'image'; src: string; alt: string; caption?: string }
      | { type: 'code'; language: string; filename?: string; code: string }
    >;
  }[];
  technologies: string[];
  githubUrl?: string;
  demoUrl?: string;
  features: string[];
  status: 'Completed' | 'In Progress' | 'Maintained' | 'Beta' | 'Active';
  startDate?: string;
  endDate?: string;
  displayDate?: string;
  readingTime?: string;
  teamInfo?: string;
  role?: string;
  featured: boolean;
  order: number;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expirationDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  imageUrl?: string;
  pdfUrl?: string;
  description?: string;
  skills?: string[];
  order: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  date: string;
  description: string;
  positionOrResult?: string; // e.g., "1st Place Winner", "Top 5 Finalist"
  imageUrl?: string;
  documentUrl?: string;
  externalUrl?: string;
  order: number;
}

export interface HackathonItem {
  id: string;
  name: string;
  projectTitle: string;
  organizer: string;
  date: string;
  location?: string; // or "Virtual"
  award?: string; // e.g., "Best AI Project", "Overall 2nd Place"
  description: string;
  teamSize?: number;
  projectUrl?: string;
  devpostUrl?: string;
  githubUrl?: string;
  technologies: string[];
  imageUrl?: string;
  order: number;
}

export interface ActivityItem {
  id: string;
  title: string;
  roleOrPosition?: string;
  role?: string;
  organization: string;
  period?: string;
  startDate?: string;
  endDate?: string;
  description: string;
  highlights?: string[];
  impact?: string;
  category: 'Club & Leadership' | 'Open Source' | 'Volunteering' | 'Mentorship' | string;
  linkUrl?: string;
  externalUrl?: string;
  order: number;
}

export interface ResumeVersion {
  id: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  fileUrl: string; // data URI or endpoint path
  isActive: boolean;
  parsedSummary?: string;
  parsedAt?: string;
}

export interface ResumeData {
  pdfUrl: string;
  lastUpdated: string;
  fileSize?: string;
}

export interface ContactSettings {
  email: string;
  location?: string;
  calendlyUrl?: string;
  responseTime?: string;
  inboundNote?: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  receivedAt: string;
}

export interface MediaItem {
  id: string;
  fileName: string;
  fileType: 'image' | 'pdf';
  fileSize: number;
  url: string;
  uploadedAt: string;
  category: 'avatar' | 'project' | 'certificate' | 'logo' | 'document' | 'other' | 'resume';
  label?: string;
}

export interface PortfolioSettings {
  portfolioName: string;
  seoTitle: string;
  seoDescription: string;
  accentColor: 'lime' | 'indigo' | 'purple' | 'blue' | 'emerald' | 'cyan' | 'amber';
  themeMode: 'dark' | 'light' | 'system';
  sectionVisibility: {
    hero: boolean;
    about: boolean;
    education: boolean;
    skills: boolean;
    experience: boolean;
    projects: boolean;
    certifications: boolean;
    achievements: boolean;
    hackathons: boolean;
    activities: boolean;
    resume: boolean;
    contact: boolean;
    githubActivity?: boolean;
  };
  sectionOrder: string[];
  lastPublishedAt?: string;
}

export type AdminTab = 
  | 'overview' 
  | 'profile' 
  | 'about' 
  | 'education' 
  | 'skills' 
  | 'experience' 
  | 'projects' 
  | 'certifications' 
  | 'showcase'
  | 'achievements' 
  | 'hackathons' 
  | 'activities' 
  | 'resume' 
  | 'contact' 
  | 'media' 
  | 'settings' 
  | 'resume-parser' 
  | 'ai-parser';

export interface FullPortfolioData {
  profile: PersonalProfile;
  education: EducationItem[];
  skills: SkillItem[];
  skillCategories?: SkillCategoryGroup[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  hackathons: HackathonItem[];
  activities: ActivityItem[];
  settings: PortfolioSettings;
  resumes: ResumeVersion[];
  media: MediaItem[];
  resume?: ResumeData;
  contactSettings?: ContactSettings;
  contactSubmissions?: ContactSubmission[];
  stats?: HighlightStat[];
  theme?: ThemeConfig;
  hideEducation?: boolean;
  hideCertifications?: boolean;
  showcaseImageUrl?: string;
}

export type PortfolioData = FullPortfolioData;

// Extracted schema from Gemini Resume Parser
export interface ParsedResumeData {
  personal?: Partial<PersonalProfile>;
  education?: EducationItem[];
  skills?: SkillItem[];
  experience?: ExperienceItem[];
  projects?: ProjectItem[];
  certifications?: CertificationItem[];
  achievements?: AchievementItem[];
  hackathons?: HackathonItem[];
  socialLinks?: SocialLink[];
  summaryNote?: string;
}

export interface ResumeDiffItem<T> {
  id: string;
  type: 'new' | 'modified' | 'identical';
  section: string;
  name: string;
  data: T;
  accepted: boolean;
}
