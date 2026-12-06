import type { WorkflowStep } from '../types/blog';

const STEP_EXTRACT_REGEX = /(\d{4})-(\d{2,})$/;
export const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
export const LEGACY_FALLBACK_CREATED_AT = '2026-01-01T00:00:00.000Z';

export function isRecentPortfolioItem(createdAt?: string, now = Date.now()): boolean {
  if (!createdAt) return false;
  const createdMs = Date.parse(createdAt);
  if (Number.isNaN(createdMs)) return false;
  return now - createdMs < FOURTEEN_DAYS_MS;
}

export function formatPortfolioStep(year: number, sequence: number): string {
  return `Portfolio-${year}-${String(sequence).padStart(2, '0')}`;
}

export function extractYearAndSeq(
  step: string,
  fallbackYear: number,
): { year: number; seq: number | null } {
  const match = STEP_EXTRACT_REGEX.exec(step ?? '');
  if (match) {
    return {
      year: Number(match[1]),
      seq: Number(match[2]),
    };
  }
  return {
    year: fallbackYear,
    seq: null,
  };
}

export function normalizePortfolioSteps(
  items: WorkflowStep[],
  defaultYear = new Date().getFullYear(),
): WorkflowStep[] {
  const yearCounters = new Map<number, number>();
  const seenIds = new Set<string>();

  return items.map((item, index) => {
    const { year } = extractYearAndSeq(item.step, defaultYear);
    const resolvedYear = item.year ?? year;
    const nextSeq = (yearCounters.get(resolvedYear) ?? 0) + 1;
    yearCounters.set(resolvedYear, nextSeq);

    let uniqueId = item.id && !seenIds.has(item.id)
      ? item.id
      : `portfolio-${resolvedYear}-${nextSeq}-${index}`;
    while (seenIds.has(uniqueId)) {
      uniqueId = `${uniqueId}-x`;
    }
    seenIds.add(uniqueId);

    return {
      ...item,
      id: uniqueId,
      year: resolvedYear,
      step: formatPortfolioStep(resolvedYear, nextSeq),
      createdAt: item.createdAt ?? LEGACY_FALLBACK_CREATED_AT,
    };
  });
}

export function getNextPortfolioStep(
  items: WorkflowStep[],
  targetYear = new Date().getFullYear(),
): string {
  const usedNums: number[] = [];

  for (const item of items) {
    const { year, seq } = extractYearAndSeq(item.step, targetYear);
    const resolvedYear = item.year ?? year;
    if (resolvedYear === targetYear) {
      usedNums.push(seq !== null ? seq : usedNums.length + 1);
    }
  }

  const nextNum = Math.max(0, ...usedNums) + 1;
  return formatPortfolioStep(targetYear, nextNum);
}
