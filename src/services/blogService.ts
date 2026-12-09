import { INITIAL_CONTENT_ITEMS } from '../data/blogData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { ContentCategory, ContentItem } from '../types/blog';
import { getAudioRecord } from '../utils/audioStorage';
import {
  getNextCategoryStep,
  loadDeletedItemIds,
  normalizeContentItems,
  parseStepYearAndSeq,
  sortContentNewestFirst,
} from '../utils/contentHelpers';

export const BLOG_ITEMS_TABLE = 'blog_items';
export const BLOG_MEDIA_BUCKET = 'blog-media';

export interface BlogItemMeta {
  year?: number;
  prompt?: string | null;
  promptEn?: string | null;
  promptKo?: string | null;
  aiTool?: string | null;
  directorNote?: string | null;
  artist?: string | null;
  duration?: string | null;
  styleText?: string | null;
  audioFileName?: string | null;
  hasUploadedAudio?: boolean;
  demoType?: ContentItem['demoType'] | null;
}

export interface BlogItemRow {
  id: string;
  no: string;
  category: string;
  title: string;
  subtitle: string | null;
  body: string | null;
  tags: string[] | null;
  media_url: string | null;
  thumbnail_url: string | null;
  audio_url: string | null;
  external_link: string | null;
  meta: BlogItemMeta | null;
  is_new: boolean | null;
  created_at: string;
  updated_at?: string;
}

export function mapRowToContentItem(row: BlogItemRow): ContentItem {
  const meta = row.meta ?? {};
  const fallbackYear = parseStepYearAndSeq(row.no, new Date().getFullYear()).year;
  return {
    id: row.id,
    step: row.no,
    year: meta.year ?? fallbackYear,
    createdAt: row.created_at,
    category: row.category as ContentCategory,
    title: row.title,
    subtitle: row.subtitle ?? undefined,
    description: row.body ?? '',
    tags: Array.isArray(row.tags) ? row.tags : [],
    mediaUrl: row.media_url ?? undefined,
    imageUrl: row.thumbnail_url ?? row.media_url ?? undefined,
    audioUrl: row.audio_url ?? undefined,
    externalUrl: row.external_link ?? undefined,
    prompt: meta.prompt ?? undefined,
    promptEn: meta.promptEn ?? undefined,
    promptKo: meta.promptKo ?? undefined,
    aiTool: meta.aiTool ?? undefined,
    directorNote: meta.directorNote ?? undefined,
    artist: meta.artist ?? undefined,
    duration: meta.duration ?? undefined,
    styleText: meta.styleText ?? undefined,
    audioFileName: meta.audioFileName ?? undefined,
    hasUploadedAudio: Boolean(meta.hasUploadedAudio || row.audio_url),
    demoType: meta.demoType ?? undefined,
  };
}

export function mapContentItemToRow(item: ContentItem): BlogItemRow {
  return {
    id: item.id,
    no: item.step,
    category: item.category,
    title: item.title,
    subtitle: item.subtitle ?? null,
    body: item.description ?? '',
    tags: Array.isArray(item.tags) ? item.tags : [],
    media_url: item.mediaUrl ?? item.imageUrl ?? null,
    thumbnail_url: item.imageUrl ?? item.mediaUrl ?? null,
    audio_url: item.audioUrl ?? null,
    external_link: item.externalUrl ?? null,
    meta: {
      year: item.year,
      prompt: item.prompt ?? null,
      promptEn: item.promptEn ?? null,
      promptKo: item.promptKo ?? null,
      aiTool: item.aiTool ?? null,
      directorNote: item.directorNote ?? null,
      artist: item.artist ?? null,
      duration: item.duration ?? null,
      styleText: item.styleText ?? null,
      audioFileName: item.audioFileName ?? null,
      hasUploadedAudio: Boolean(item.hasUploadedAudio),
      demoType: item.demoType ?? null,
    },
    is_new: false,
    created_at: item.createdAt || new Date().toISOString(),
  };
}

export async function fetchBlogItems(category?: ContentCategory): Promise<{
  items: ContentItem[];
  source: 'supabase' | 'local';
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      items: [],
      source: 'local',
    };
  }

  try {
    let query = supabase
      .from(BLOG_ITEMS_TABLE)
      .select('*')
      .order('created_at', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) {
      return {
        items: [],
        source: 'local',
        error: `Supabase 조회 오류: ${error.message}`,
      };
    }

    const deletedIds = loadDeletedItemIds();
    const mapped = normalizeContentItems(
      ((data ?? []) as BlogItemRow[])
        .map(mapRowToContentItem)
        .filter((item) => !deletedIds.has(item.id)),
    );
    return {
      items: sortContentNewestFirst(mapped),
      source: 'supabase',
    };
  } catch (err) {
    return {
      items: [],
      source: 'local',
      error: `네트워크 오류로 Supabase 데이터를 불러오지 못했습니다: ${err instanceof Error ? err.message : '알 수 없는 오류'}`,
    };
  }
}

export function getNextBlogNo(
  items: ContentItem[],
  category: ContentCategory,
  targetYear = new Date().getFullYear(),
): string {
  return getNextCategoryStep(items, category, targetYear);
}

export async function upsertBlogItem(item: ContentItem): Promise<{
  ok: boolean;
  item?: ContentItem;
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase가 설정되지 않았습니다.' };
  }
  try {
    const row = mapContentItemToRow(item);
    const { data, error } = await supabase
      .from(BLOG_ITEMS_TABLE)
      .upsert(row, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) {
      return { ok: false, error: `Supabase 저장 실패: ${error.message}` };
    }
    return { ok: true, item: mapRowToContentItem(data as BlogItemRow) };
  } catch (err) {
    return {
      ok: false,
      error: `Supabase 저장 중 오류: ${err instanceof Error ? err.message : '알 수 없는 오류'}`,
    };
  }
}

export function extractStorageObjectPath(url?: string | null): string | null {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return null;
  const marker = `/storage/v1/object/public/${BLOG_MEDIA_BUCKET}/`;
  const idx = trimmed.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = trimmed.slice(idx + marker.length).split('?')[0];
  if (!rawPath) return null;
  try {
    return decodeURIComponent(rawPath);
  } catch {
    return rawPath;
  }
}

export async function deleteBlogItem(
  id: string,
  targetItem?: ContentItem,
  remainingItems: ContentItem[] = [],
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase가 설정되지 않았습니다.' };
  }
  try {
    const { error } = await supabase
      .from(BLOG_ITEMS_TABLE)
      .delete()
      .eq('id', id)
      .select('id');
    if (error) {
      return { ok: false, error: `Supabase 삭제 실패: ${error.message}` };
    }

    if (targetItem) {
      const candidatePaths = new Set<string>();
      for (const url of [targetItem.imageUrl, targetItem.mediaUrl, targetItem.audioUrl]) {
        const path = extractStorageObjectPath(url);
        if (path) candidatePaths.add(path);
      }

      if (candidatePaths.size > 0) {
        const referencedPaths = new Set<string>();
        for (const item of remainingItems) {
          if (item.id === id) continue;
          for (const url of [item.imageUrl, item.mediaUrl, item.audioUrl]) {
            const path = extractStorageObjectPath(url);
            if (path) referencedPaths.add(path);
          }
        }
        const unreferenced = Array.from(candidatePaths).filter(
          (p) => !referencedPaths.has(p),
        );
        if (unreferenced.length > 0) {
          try {
            await supabase.storage.from(BLOG_MEDIA_BUCKET).remove(unreferenced);
          } catch {
            // Storage cleanup is best-effort and must not fail DB deletion
          }
        }
      }
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: `Supabase 삭제 중 오류: ${err instanceof Error ? err.message : '알 수 없는 오류'}`,
    };
  }
}

function dataUrlToBlob(dataUrl: string): { blob: Blob; ext: string } {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header?.match(/data:([^;]+);base64/);
  const mime = mimeMatch?.[1] || 'application/octet-stream';
  const ext = mime.split('/')[1]?.replace('jpeg', 'jpg') || 'bin';
  const binary = atob(base64 || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { blob: new Blob([bytes], { type: mime }), ext };
}

export async function uploadMediaToStorage(
  fileOrBlobOrDataUrl: Blob | File | string,
  folder: 'images' | 'audio' | 'thumbnails',
  fileNameHint?: string,
): Promise<{ url?: string; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase가 설정되지 않았습니다.' };
  }

  try {
    let body: Blob | File;
    let ext = 'bin';
    let contentType: string | undefined;

    if (typeof fileOrBlobOrDataUrl === 'string') {
      if (!fileOrBlobOrDataUrl.startsWith('data:')) {
        return { url: fileOrBlobOrDataUrl };
      }
      const converted = dataUrlToBlob(fileOrBlobOrDataUrl);
      body = converted.blob;
      ext = converted.ext;
      contentType = converted.blob.type;
    } else if (fileOrBlobOrDataUrl instanceof File) {
      body = fileOrBlobOrDataUrl;
      ext = fileOrBlobOrDataUrl.name.split('.').pop()?.toLowerCase() || 'bin';
      contentType = fileOrBlobOrDataUrl.type || undefined;
    } else {
      body = fileOrBlobOrDataUrl;
      contentType = fileOrBlobOrDataUrl.type || undefined;
      ext = contentType?.split('/')[1]?.replace('jpeg', 'jpg').split(';')[0] || 'bin';
    }

    const safeBase = (fileNameHint || 'media')
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .slice(0, 40) || 'media';
    const path = `${folder}/${Date.now()}-${safeBase}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(BLOG_MEDIA_BUCKET)
      .upload(path, body, {
        cacheControl: '3600',
        upsert: false,
        contentType,
      });

    if (uploadError) {
      return { error: `Storage 업로드 실패: ${uploadError.message}` };
    }

    const { data } = supabase.storage.from(BLOG_MEDIA_BUCKET).getPublicUrl(path);
    return { url: data.publicUrl };
  } catch (err) {
    return {
      error: `Storage 업로드 중 오류: ${err instanceof Error ? err.message : '알 수 없는 오류'}`,
    };
  }
}

export function isUnmigratedLocalMedia(url?: string | null): boolean {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/blog/assets/')
  ) {
    return false;
  }
  return true;
}

async function extractBlobFromUrlOrIdb(
  rawUrl: string,
  itemId: string,
  fieldHint: 'image' | 'audio',
): Promise<{ blob?: Blob; fileName?: string; staticUrl?: string }> {
  const trimmed = rawUrl.trim();
  const idbKey = trimmed.replace(/^idb:/i, '');

  // 1) IndexedDB media store lookup (by explicit key or itemId)
  for (const key of [idbKey, trimmed, itemId]) {
    if (!key) continue;
    const record = await getAudioRecord(key);
    if (record?.dataUrl) {
      return {
        blob: dataUrlToBlob(record.dataUrl).blob,
        fileName: record.fileName,
      };
    }
  }

  // 2) data: URL -> Blob
  if (trimmed.startsWith('data:')) {
    try {
      const res = await fetch(trimmed);
      return { blob: await res.blob() };
    } catch {
      return { blob: dataUrlToBlob(trimmed).blob };
    }
  }

  // 3) blob: URL -> Blob
  if (trimmed.startsWith('blob:')) {
    try {
      const res = await fetch(trimmed);
      if (res.ok) {
        return { blob: await res.blob() };
      }
    } catch {
      // Stale blob URL
    }
  }

  // 4) Fallback: check INITIAL_CONTENT_ITEMS or localStorage for matching item id
  const candidates: ContentItem[] = [...INITIAL_CONTENT_ITEMS];
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem('bhjeon-content-items');
      if (raw) {
        const parsed = JSON.parse(raw) as ContentItem[];
        if (Array.isArray(parsed)) {
          candidates.unshift(...parsed);
        }
      }
    } catch {
      // Ignore storage parse failure
    }
  }

  for (const cand of candidates) {
    if (cand.id !== itemId) continue;
    const fallbackUrl =
      fieldHint === 'audio' ? cand.audioUrl : cand.imageUrl || cand.mediaUrl;
    if (!fallbackUrl) continue;
    if (!isUnmigratedLocalMedia(fallbackUrl)) {
      return { staticUrl: fallbackUrl };
    }
    if (fallbackUrl.startsWith('data:')) {
      return { blob: dataUrlToBlob(fallbackUrl).blob };
    }
  }

  return {};
}

export async function prepareItemMediaForSupabase(item: ContentItem): Promise<{
  item: ContentItem;
  uploadedCount: number;
  missingMedia: boolean;
  warnings: string[];
}> {
  const warnings: string[] = [];
  let uploadedCount = 0;
  let missingMedia = false;

  let nextImageUrl = item.imageUrl;
  let nextMediaUrl = item.mediaUrl;
  let nextAudioUrl = item.audioUrl;

  const imageCandidate = item.imageUrl || item.mediaUrl;
  if (imageCandidate && isUnmigratedLocalMedia(imageCandidate)) {
    const extracted = await extractBlobFromUrlOrIdb(imageCandidate, item.id, 'image');
    if (extracted.staticUrl) {
      nextImageUrl = extracted.staticUrl;
      nextMediaUrl = extracted.staticUrl;
    } else if (extracted.blob) {
      const uploaded = await uploadMediaToStorage(
        extracted.blob,
        'images',
        extracted.fileName || item.step || item.id,
      );
      if (uploaded.url) {
        nextImageUrl = uploaded.url;
        nextMediaUrl = uploaded.url;
        uploadedCount += 1;
      } else if (uploaded.error) {
        warnings.push(uploaded.error);
      }
    } else {
      missingMedia = true;
    }
  }

  const audioCandidate = item.audioUrl;
  if (audioCandidate && isUnmigratedLocalMedia(audioCandidate)) {
    const extracted = await extractBlobFromUrlOrIdb(audioCandidate, item.id, 'audio');
    if (extracted.staticUrl) {
      nextAudioUrl = extracted.staticUrl;
    } else if (extracted.blob) {
      const uploaded = await uploadMediaToStorage(
        extracted.blob,
        'audio',
        extracted.fileName || item.audioFileName || item.step || item.id,
      );
      if (uploaded.url) {
        nextAudioUrl = uploaded.url;
        uploadedCount += 1;
      } else if (uploaded.error) {
        warnings.push(uploaded.error);
      }
    } else {
      missingMedia = true;
    }
  } else if (!audioCandidate && item.hasUploadedAudio) {
    const extracted = await extractBlobFromUrlOrIdb(item.id, item.id, 'audio');
    if (extracted.blob) {
      const uploaded = await uploadMediaToStorage(
        extracted.blob,
        'audio',
        extracted.fileName || item.audioFileName || item.step || item.id,
      );
      if (uploaded.url) {
        nextAudioUrl = uploaded.url;
        uploadedCount += 1;
      } else if (uploaded.error) {
        warnings.push(uploaded.error);
      }
    } else {
      missingMedia = true;
    }
  }

  return {
    item: {
      ...item,
      imageUrl: nextImageUrl,
      mediaUrl: nextMediaUrl,
      audioUrl: nextAudioUrl,
      hasUploadedAudio: Boolean(item.hasUploadedAudio || nextAudioUrl),
    },
    uploadedCount,
    missingMedia,
    warnings,
  };
}

export interface MigrationSummary {
  migratedCount: number;
  uploadedMediaCount: number;
  missingMediaTitles: string[];
  failedMediaTitles: string[];
  updatedItems: ContentItem[];
  error?: string;
}

export async function migrateLocalItemsToSupabase(
  localItems: ContentItem[],
): Promise<MigrationSummary> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      migratedCount: 0,
      uploadedMediaCount: 0,
      missingMediaTitles: [],
      failedMediaTitles: [],
      updatedItems: localItems,
      error: 'Supabase가 설정되지 않았습니다.',
    };
  }

  try {
    const deletedIds = loadDeletedItemIds();
    const activeLocalItems = localItems.filter((item) => !deletedIds.has(item.id));
    const prepared: ContentItem[] = [];
    let uploadedMediaCount = 0;
    const missingMediaTitles: string[] = [];
    const failedMediaTitles: string[] = [];

    for (const item of activeLocalItems) {
      const result = await prepareItemMediaForSupabase(item);
      prepared.push(result.item);
      uploadedMediaCount += result.uploadedCount;
      if (result.missingMedia) {
        missingMediaTitles.push(item.title);
      }
      if (result.warnings.length > 0) {
        failedMediaTitles.push(item.title);
      }
    }

    const rows = prepared.map(mapContentItemToRow);
    const { error } = await supabase
      .from(BLOG_ITEMS_TABLE)
      .upsert(rows, { onConflict: 'id' });

    if (error) {
      return {
        migratedCount: 0,
        uploadedMediaCount,
        missingMediaTitles,
        failedMediaTitles,
        updatedItems: prepared,
        error: `마이그레이션 실패: ${error.message}`,
      };
    }

    return {
      migratedCount: rows.length,
      uploadedMediaCount,
      missingMediaTitles,
      failedMediaTitles,
      updatedItems: prepared,
    };
  } catch (err) {
    return {
      migratedCount: 0,
      uploadedMediaCount: 0,
      missingMediaTitles: [],
      failedMediaTitles: [],
      updatedItems: localItems,
      error: `마이그레이션 중 오류: ${err instanceof Error ? err.message : '알 수 없는 오류'}`,
    };
  }
}
