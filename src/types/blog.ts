export type ThemeMode = 'light' | 'dark';

export type ContentCategory =
  | 'Notes'
  | 'Artworks'
  | 'Cinema'
  | 'Music'
  | 'App Lab';

export type ActiveMenu = ContentCategory | 'Profile' | 'Contact' | 'Admin';

export interface NavItem {
  id: string;
  label: ActiveMenu;
  href: string;
}

export interface ContentItem {
  id: string;
  step: string;
  year: number;
  createdAt: string;
  category: ContentCategory;
  title: string;
  subtitle?: string;
  description: string;
  tags: string[];
  mediaUrl?: string;
  imageUrl?: string;
  externalUrl?: string;
  prompt?: string;
  promptEn?: string;
  promptKo?: string;
  aiTool?: string;
  directorNote?: string;
  artist?: string;
  duration?: string;
  styleText?: string;
  audioFileName?: string;
  audioUrl?: string;
  hasUploadedAudio?: boolean;
  demoType?: 'ai-go' | 'python-edu' | 'iframe';
}

export interface FeaturedPost {
  id: string;
  category: string;
  title: string;
  summary: string;
  status: string;
  publishedAt: string;
  link: string | null;
  thumbnailLabel: string;
  accentTag: string;
}

export interface CoreTrack {
  id: string;
  title: string;
  description: string;
  mappedCategories: string[];
  postCount: number;
}

export interface ArchiveCategory {
  id: string;
  label: string;
  count: number;
  description: string;
}

export interface BlogPostCard {
  id: string;
  category: string;
  title: string;
  summary: string;
  publishedAt: string;
}

export interface WorkflowStep {
  id?: string;
  step: string;
  year?: number;
  createdAt?: string;
  title: string;
  subtitle: string;
  description: string;
  tools: string[];
  output: string;
}

export interface ExternalLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  description: string;
}

export interface OperatorProfile {
  name: string;
  role: string;
  bio: string;
  imagePath: string;
  imageAlt: string;
  keywords: string[];
}

export type EditableSectionType = 'app-tool' | 'portfolio' | 'blog' | 'recent-works';
