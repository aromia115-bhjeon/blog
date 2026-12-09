import type { ContentCategory, ContentItem } from '../types/blog';

const STEP_REGEX = /(\d{4})-(\d{2,})$/;
const DEFAULT_ART_BY_ID: Record<string, string> = {
  'art-2026-01': 'assets/art-kintsugi.svg',
  'art-2026-02': 'assets/art-cage.svg',
  'art-2026-03': 'assets/art-monks.svg',
};
export const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
export const LEGACY_CREATED_AT = '2026-01-01T00:00:00.000Z';

export function formatContentStep(
  category: ContentCategory,
  year: number,
  seq: number,
): string {
  return `${category}-${year}-${String(seq).padStart(2, '0')}`;
}

export function parseStepYearAndSeq(
  step: string,
  fallbackYear: number,
): { year: number; seq: number | null } {
  const match = STEP_REGEX.exec(step ?? '');
  if (match) {
    return { year: Number(match[1]), seq: Number(match[2]) };
  }
  return { year: fallbackYear, seq: null };
}

export function isRecentItem(createdAt?: string, now = Date.now()): boolean {
  if (!createdAt) return false;
  const time = Date.parse(createdAt);
  if (Number.isNaN(time)) return false;
  return now - time < FOURTEEN_DAYS_MS;
}

export function resolveAssetUrl(url?: string | null): string | undefined {
  const trimmed = (url ?? '').trim();
  if (!trimmed || trimmed.startsWith('blob:')) return undefined;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  const cleanRel = trimmed.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleanRel}`;
}

export function mergePrompts(
  promptEn?: string | null,
  promptKo?: string | null,
  prompt?: string | null,
): string {
  const en = (promptEn ?? prompt ?? '').trim();
  const ko = (promptKo ?? '').trim();
  if (en && ko) {
    return en === ko ? en : `${en}\n\n${ko}`;
  }
  return en || ko || '';
}

export function normalizeContentItems(
  items: ContentItem[],
  defaultYear = new Date().getFullYear(),
): ContentItem[] {
  const usedSteps = new Set<string>();
  const maxByCatYear = new Map<string, number>();
  const seenIds = new Set<string>();

  for (const item of items) {
    const rawCat = item.category as string;
    const normalizedCategory: ContentCategory =
      rawCat === 'News'
        ? 'Notes'
        : rawCat === 'AI Arts'
          ? 'Artworks'
          : rawCat === 'Cinema & Video'
            ? 'Cinema'
            : rawCat === 'AI Play'
              ? 'App Lab'
              : item.category;
    const { year, seq } = parseStepYearAndSeq(item.step, defaultYear);
    const resolvedYear = item.year || year;
    const key = `${normalizedCategory}:${resolvedYear}`;
    if (seq !== null && seq > (maxByCatYear.get(key) ?? 0)) {
      maxByCatYear.set(key, seq);
    }
  }

  return items.map((item, idx) => {
    const rawCat = item.category as string;
    const normalizedCategory: ContentCategory =
      rawCat === 'News'
        ? 'Notes'
        : rawCat === 'AI Arts'
          ? 'Artworks'
          : rawCat === 'Cinema & Video'
            ? 'Cinema'
            : rawCat === 'AI Play'
              ? 'App Lab'
              : item.category;
    const { year, seq } = parseStepYearAndSeq(item.step, defaultYear);
    const resolvedYear = item.year || year;
    const catYearKey = `${normalizedCategory}:${resolvedYear}`;

    let resolvedSeq = seq;
    if (resolvedSeq === null || usedSteps.has(`${catYearKey}:${resolvedSeq}`)) {
      resolvedSeq = (maxByCatYear.get(catYearKey) ?? 0) + 1;
      maxByCatYear.set(catYearKey, resolvedSeq);
    }
    usedSteps.add(`${catYearKey}:${resolvedSeq}`);

    let uid = item.id && !seenIds.has(item.id) ? item.id : `item-${idx}-${Date.now()}`;
    while (seenIds.has(uid)) {
      uid = `${uid}-x`;
    }
    seenIds.add(uid);

    const record = item as unknown as Record<string, unknown>;
    const candidateImage = [
      item.imageUrl,
      item.mediaUrl,
      record.image,
      record.imageSrc,
      record.src,
      record.thumbnail,
    ].find((v): v is string => typeof v === 'string' && v.trim().length > 0);
    const safeImage =
      candidateImage && !candidateImage.trim().startsWith('blob:')
        ? candidateImage.trim()
        : DEFAULT_ART_BY_ID[uid];

    return {
      ...item,
      id: uid,
      category: normalizedCategory,
      year: resolvedYear,
      step: formatContentStep(normalizedCategory, resolvedYear, resolvedSeq),
      createdAt: item.createdAt || LEGACY_CREATED_AT,
      tags: Array.isArray(item.tags) ? item.tags : [],
      imageUrl: safeImage,
      mediaUrl: safeImage,
      promptEn: item.promptEn || item.prompt,
    };
  });
}

export const DELETED_IDS_STORAGE_KEY = 'bhjeon-deleted-ids';

export function loadDeletedItemIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(DELETED_IDS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((v): v is string => typeof v === 'string' && v.length > 0));
  } catch {
    return new Set();
  }
}

export function saveDeletedItemIds(ids: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DELETED_IDS_STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore storage write failure
  }
}

export function addDeletedItemId(id: string): Set<string> {
  const next = loadDeletedItemIds();
  next.add(id);
  saveDeletedItemIds(next);
  return next;
}

export function removeDeletedItemId(id: string): Set<string> {
  const next = loadDeletedItemIds();
  if (next.delete(id)) {
    saveDeletedItemIds(next);
  }
  return next;
}

export function hydrateContentItems(
  storedItems: ContentItem[],
  seedItems: ContentItem[],
  deletedIds: Set<string> = loadDeletedItemIds(),
): ContentItem[] {
  const activeStored = storedItems.filter((item) => !deletedIds.has(item.id));
  const normalized = normalizeContentItems(activeStored);
  const existingIds = new Set(normalized.map((item) => item.id));
  const existingSteps = new Set(normalized.map((item) => item.step));
  const missingSeeds = seedItems.filter(
    (seed) =>
      !deletedIds.has(seed.id) &&
      !existingIds.has(seed.id) &&
      !existingSteps.has(seed.step),
  );
  if (missingSeeds.length === 0) {
    return normalized;
  }
  return normalizeContentItems([...normalized, ...missingSeeds]);
}

export function normalizeCategoryName(raw?: string | null): ContentCategory | null {
  const cleaned = (raw ?? '').trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
  switch (cleaned) {
    case 'notes':
    case 'news':
      return 'Notes';
    case 'artworks':
    case 'ai arts':
      return 'Artworks';
    case 'cinema':
    case 'cinema & video':
    case 'cinema video':
      return 'Cinema';
    case 'music':
      return 'Music';
    case 'app lab':
    case 'applab':
    case 'ai play':
      return 'App Lab';
    default:
      return null;
  }
}

export function getCategoryItemCounts(
  items: ContentItem[],
  deletedIds: Set<string> = loadDeletedItemIds(),
): Record<ContentCategory, number> {
  const counts: Record<ContentCategory, number> = {
    Notes: 0,
    Artworks: 0,
    Cinema: 0,
    Music: 0,
    'App Lab': 0,
  };
  for (const item of items) {
    if (deletedIds.has(item.id)) continue;
    const cat = normalizeCategoryName(item.category);
    if (cat) {
      counts[cat] += 1;
    }
  }
  return counts;
}

export function getNextCategoryStep(
  items: ContentItem[],
  category: ContentCategory,
  targetYear = new Date().getFullYear(),
): string {
  const used = items
    .filter((item) => item.category === category)
    .map((item) => parseStepYearAndSeq(item.step, targetYear))
    .filter((parsed) => parsed.year === targetYear)
    .map((parsed) => parsed.seq ?? 0);

  const maxSeq = Math.max(0, ...used);
  return formatContentStep(category, targetYear, maxSeq + 1);
}

export function sortContentNewestFirst(items: ContentItem[]): ContentItem[] {
  return [...items].sort((a, b) => {
    const aParsed = parseStepYearAndSeq(a.step, a.year);
    const bParsed = parseStepYearAndSeq(b.step, b.year);
    if (bParsed.year !== aParsed.year) return bParsed.year - aParsed.year;
    return (bParsed.seq ?? 0) - (aParsed.seq ?? 0);
  });
}

export function filterContentItems(
  items: ContentItem[],
  searchQuery: string,
): ContentItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  if (!normalizedQuery) return items;

  return items.filter((item) => {
    const itemTags = item.tags ?? [];
    const record = item as unknown as Record<string, unknown>;
    const textFields = [
      record.title,
      record.subtitle,
      record.summary,
      record.description,
      record.content,
      record.body,
      record.prompt,
      record.promptEn,
      record.promptKo,
      record.aiTool,
      record.directorNote,
      record.artist,
      record.styleText,
      itemTags.join(' '),
    ]
      .filter((v): v is string => typeof v === 'string' && v.length > 0)
      .join(' ')
      .toLowerCase();

    return textFields.includes(normalizedQuery);
  });
}
