export type ChatLanguage = 'en' | 'hi';

export interface ChatSourceRef {
  title: string;
  sectionLabel: string;
  anchor: string;
  url?: string;
}

export interface ProjectCardPayload {
  id: string;
  title: string;
  category: string;
  status: string;
  plainSummary: string;
  problemSolved: string;
  features: string[];
  technologies: string[];
  contribution: string;
  imageUrl?: string;
  githubUrl?: string;
  demoUrl?: string;
}

export interface ResumeLinkPayload {
  label: string;
  url: string;
  fileName: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  sources?: ChatSourceRef[];
  projects?: ProjectCardPayload[];
  resumeLink?: ResumeLinkPayload;
  followUpQuestions?: string[];
  feedback?: 'helpful' | 'not_helpful';
  isStreaming?: boolean;
  error?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface RecruiterQuickAction {
  id: string;
  label: string;
  prompt: string;
}

export interface JobRoleOption {
  id: string;
  label: string;
}

export interface ChatSuggestionsResponse {
  suggestedQuestions: string[];
  recruiterActions: RecruiterQuickAction[];
  roles: JobRoleOption[];
}
