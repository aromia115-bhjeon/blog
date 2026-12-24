export type ThemeMode = 'light' | 'dark';

export type ContentCategory =
  | 'Notes'
  | 'Artworks'
  | 'Cinema'
  | 'Music'
  | 'App Lab';

export type ActiveMenu = 'Home' | ContentCategory | 'Profile' | 'Contact' | 'Admin';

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

export type HddSnapshotSource = 'scheduled' | 'manual';
export type HddGranularity = 'weekly' | 'monthly';

export interface HddUsageSnapshot {
  id?: number | string;
  host_name: string;
  drive: string;
  total_gb: number;
  used_gb: number;
  free_gb: number;
  recorded_at: string;
  week_key: string;
  source: HddSnapshotSource;
}

export interface HddPeriodStat {
  period_key: string;
  week_key: string;
  drive: string;
  total_gb: number;
  used_gb: number;
  free_gb: number;
  used_percent: number;
  free_percent: number;
  delta_used_gb: number | null;
  recorded_at: string;
  source: HddSnapshotSource;
}

export type WeeklyHddStat = HddPeriodStat;

export interface HddTimelineBucket {
  period_key: string;
  used_gb: number | null;
  free_gb: number | null;
  total_gb: number | null;
  has_data: boolean;
}
