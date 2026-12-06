export function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const watchMatch = /[?&]v=([^&#]+)/.exec(trimmed);
  if (watchMatch) return watchMatch[1];
  const shortsMatch = /youtube\.com\/shorts\/([^?&#/]+)/.exec(trimmed);
  if (shortsMatch) return shortsMatch[1];
  const embedMatch = /youtube\.com\/embed\/([^?&#/]+)/.exec(trimmed);
  if (embedMatch) return embedMatch[1];
  const shortLink = /youtu\.be\/([^?&#/]+)/.exec(trimmed);
  if (shortLink) return shortLink[1];
  return null;
}

export function getYouTubeThumbnailUrl(url?: string): string | null {
  const id = extractYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export function toYouTubeEmbedUrl(url?: string): string | null {
  const id = extractYouTubeId(url);
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

export function isDirectVideoUrl(url?: string): boolean {
  if (!url) return false;
  const clean = url.trim().split(/[?#]/)[0].toLowerCase();
  return (
    clean.endsWith('.mp4') ||
    clean.endsWith('.webm') ||
    clean.endsWith('.mov') ||
    clean.endsWith('.m4v') ||
    clean.endsWith('.ogv') ||
    url.trim().startsWith('blob:') ||
    url.trim().startsWith('data:video/')
  );
}
