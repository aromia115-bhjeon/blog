import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { ContentCategory, ContentItem } from '../types/blog';
import { getAudioRecord } from '../utils/audioStorage';
import {
  getNextCategoryStep,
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

    const mapped = normalizeContentItems(((data ?? []) as BlogItemRow[]).map(mapRowToContentItem));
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

export async function deleteBlogItem(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase가 설정되지 않았습니다.' };
  }
  try {
    const { error } = await supabase.from(BLOG_ITEMS_TABLE).delete().eq('id', id);
    if (error) {
      return { ok: false, error: `Supabase 삭제 실패: ${error.message}` };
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
  fileOrDataUrl: File | string,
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

    if (typeof fileOrDataUrl === 'string') {
      if (!fileOrDataUrl.startsWith('data:')) {
        return { url: fileOrDataUrl };
      }
      const converted = dataUrlToBlob(fileOrDataUrl);
      body = converted.blob;
      ext = converted.ext;
      contentType = converted.blob.type;
    } else {
      body = fileOrDataUrl;
      ext = fileOrDataUrl.name.split('.').pop()?.toLowerCase() || 'bin';
      contentType = fileOrDataUrl.type || undefined;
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

function isRemoteOrStaticPath(url?: string | null): boolean {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/blog/assets/')
  );
}

export async function prepareItemMediaForSupabase(item: ContentItem): Promise<{
  item: ContentItem;
  warnings: string[];
}> {
  const warnings: string[] = [];
  let nextImageUrl = item.imageUrl;
  let nextMediaUrl = item.mediaUrl;
  let nextAudioUrl = item.audioUrl;

  const imageCandidate = item.imageUrl || item.mediaUrl;
  if (imageCandidate && !isRemoteOrStaticPath(imageCandidate)) {
    if (imageCandidate.startsWith('data:')) {
      const uploaded = await uploadMediaToStorage(imageCandidate, 'images', item.step || item.id);
      if (uploaded.url) {
        nextImageUrl = uploaded.url;
        nextMediaUrl = uploaded.url;
      } else if (uploaded.error) {
        warnings.push(uploaded.error);
      }
    }
  }

  const audioCandidate = item.audioUrl;
  if (audioCandidate && !isRemoteOrStaticPath(audioCandidate)) {
    if (audioCandidate.startsWith('data:')) {
      const uploaded = await uploadMediaToStorage(
        audioCandidate,
        'audio',
        item.audioFileName || item.step || item.id,
      );
      if (uploaded.url) {
        nextAudioUrl = uploaded.url;
      } else if (uploaded.error) {
        warnings.push(uploaded.error);
      }
    } else {
      const record = await getAudioRecord(audioCandidate);
      if (record?.dataUrl) {
        const uploaded = await uploadMediaToStorage(
          record.dataUrl,
          'audio',
          record.fileName || item.audioFileName || item.step || item.id,
        );
        if (uploaded.url) {
          nextAudioUrl = uploaded.url;
        } else if (uploaded.error) {
          warnings.push(uploaded.error);
        }
      }
    }
  } else if (!audioCandidate && item.hasUploadedAudio) {
    const record = await getAudioRecord(item.id);
    if (record?.dataUrl) {
      const uploaded = await uploadMediaToStorage(
        record.dataUrl,
        'audio',
        record.fileName || item.audioFileName || item.step || item.id,
      );
      if (uploaded.url) {
        nextAudioUrl = uploaded.url;
      } else if (uploaded.error) {
        warnings.push(uploaded.error);
      }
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
    warnings,
  };
}

export async function migrateLocalItemsToSupabase(localItems: ContentItem[]): Promise<{
  migratedCount: number;
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { migratedCount: 0, error: 'Supabase가 설정되지 않았습니다.' };
  }

  try {
    const prepared: ContentItem[] = [];
    const allWarnings: string[] = [];
    for (const item of localItems) {
      const result = await prepareItemMediaForSupabase(item);
      prepared.push(result.item);
      if (result.warnings.length > 0) {
        allWarnings.push(...result.warnings);
      }
    }

    const rows = prepared.map(mapContentItemToRow);
    const { error } = await supabase
      .from(BLOG_ITEMS_TABLE)
      .upsert(rows, { onConflict: 'id' });

    if (error) {
      return { migratedCount: 0, error: `마이그레이션 실패: ${error.message}` };
    }
    return {
      migratedCount: rows.length,
      error: allWarnings.length > 0 ? allWarnings[0] : undefined,
    };
  } catch (err) {
    return {
      migratedCount: 0,
      error: `마이그레이션 중 오류: ${err instanceof Error ? err.message : '알 수 없는 오류'}`,
    };
  }
}
