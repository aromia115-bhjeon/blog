import type { BlogPostCard, ContentCategory, CoreTrack, FeaturedPost } from '../types/blog';

const VALID_CATEGORIES = new Set<ContentCategory>([
  'Notes',
  'Artworks',
  'Cinema',
  'Music',
  'App Lab',
]);

export function mapToContentCategory(raw?: string): ContentCategory {
  const value = (raw ?? '').trim();
  if (value === 'News') return 'Notes';
  if (value === 'AI Arts') return 'Artworks';
  if (value === 'Cinema & Video') return 'Cinema';
  if (value === 'AI Play') return 'App Lab';
  if (VALID_CATEGORIES.has(value as ContentCategory)) {
    return value as ContentCategory;
  }
  switch (value) {
    case '일반앱':
    case '업무':
    case 'IT':
    case 'AI':
    case 'App & Tool':
      return 'App Lab';
    case '미디어':
    case '영화':
    case '여행':
      return 'Cinema';
    case '소설':
    case '책':
      return 'Artworks';
    case '재테크':
    case '기타':
      return 'Notes';
    default:
      return 'Notes';
  }
}

export function normalizeAppTools(items: CoreTrack[]): CoreTrack[] {
  return items.map((item) => ({
    ...item,
    mappedCategories: Array.from(
      new Set((item.mappedCategories ?? []).map((cat) => mapToContentCategory(cat))),
    ),
  }));
}

export function normalizeBlogPosts(items: BlogPostCard[]): BlogPostCard[] {
  return items.map((item) => ({
    ...item,
    category: mapToContentCategory(item.category),
  }));
}

export function normalizeRecentWorks(items: FeaturedPost[]): FeaturedPost[] {
  return items.map((item) => ({
    ...item,
    category: mapToContentCategory(item.category),
    accentTag: mapToContentCategory(item.accentTag || item.category),
  }));
}
