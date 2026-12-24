import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  HddGranularity,
  HddPeriodStat,
  HddSnapshotSource,
  HddTimelineBucket,
  HddUsageSnapshot,
} from '../types/blog';

const LOCAL_MANUAL_HDD_KEY = 'bhjeon-hdd-manual-snapshots';

export function getIsoWeekKey(date: Date = new Date()): string {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function normalizeSnapshot(raw: Partial<HddUsageSnapshot>): HddUsageSnapshot | null {
  if (!raw.drive || !raw.week_key) return null;
  const total = Number(raw.total_gb ?? 0);
  const used = Number(raw.used_gb ?? 0);
  const free = Number(raw.free_gb ?? Math.max(0, total - used));
  return {
    id: raw.id,
    host_name: String(raw.host_name || 'BHJEON-PC'),
    drive: String(raw.drive).toUpperCase().endsWith(':')
      ? String(raw.drive).toUpperCase()
      : `${String(raw.drive).toUpperCase()}:`,
    total_gb: Number(total.toFixed(2)),
    used_gb: Number(used.toFixed(2)),
    free_gb: Number(free.toFixed(2)),
    recorded_at: raw.recorded_at || new Date().toISOString(),
    week_key: String(raw.week_key),
    source: raw.source === 'manual' ? 'manual' : 'scheduled',
  };
}

function readLocalManualSnapshots(): HddUsageSnapshot[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_MANUAL_HDD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<HddUsageSnapshot>[];
    return Array.isArray(parsed)
      ? parsed.map(normalizeSnapshot).filter((x): x is HddUsageSnapshot => x !== null)
      : [];
  } catch {
    return [];
  }
}

function mergeSnapshots(base: HddUsageSnapshot[], overrides: HddUsageSnapshot[]): HddUsageSnapshot[] {
  const map = new Map<string, HddUsageSnapshot>();
  for (const item of base) {
    map.set(`${item.host_name}|${item.drive}|${item.week_key}`, item);
  }
  for (const item of overrides) {
    const key = `${item.host_name}|${item.drive}|${item.week_key}`;
    const existing = map.get(key);
    if (!existing || new Date(item.recorded_at).getTime() >= new Date(existing.recorded_at).getTime()) {
      map.set(key, item);
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    a.week_key === b.week_key
      ? a.drive.localeCompare(b.drive)
      : a.week_key.localeCompare(b.week_key),
  );
}

export async function fetchHddSnapshots(): Promise<{
  snapshots: HddUsageSnapshot[];
  origin: 'supabase' | 'local-json';
}> {
  const localOverrides = readLocalManualSnapshots();

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('hdd_usage_snapshots')
        .select('*')
        .order('week_key', { ascending: true });

      if (!error && Array.isArray(data) && data.length > 0) {
        const normalized = data
          .map((row) => normalizeSnapshot(row as Partial<HddUsageSnapshot>))
          .filter((x): x is HddUsageSnapshot => x !== null);
        return {
          snapshots: mergeSnapshots(normalized, localOverrides),
          origin: 'supabase',
        };
      }
    } catch {
      // Fallback to local JSON
    }
  }

  try {
    const res = await fetch(`${import.meta.env.BASE_URL}data/hdd-usage.json`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const json = (await res.json()) as Partial<HddUsageSnapshot>[];
      const normalized = Array.isArray(json)
        ? json.map(normalizeSnapshot).filter((x): x is HddUsageSnapshot => x !== null)
        : [];
      return {
        snapshots: mergeSnapshots(normalized, localOverrides),
        origin: 'local-json',
      };
    }
  } catch {
    // Ignore fetch failure
  }

  return { snapshots: localOverrides, origin: 'local-json' };
}

export async function saveManualHddSnapshot(input: {
  drive: string;
  total_gb: number;
  used_gb: number;
  free_gb: number;
  host_name?: string;
  week_key?: string;
  source?: HddSnapshotSource;
}): Promise<{ snapshot: HddUsageSnapshot; savedToSupabase: boolean }> {
  const normalized = normalizeSnapshot({
    host_name: input.host_name || 'BHJEON-PC',
    drive: input.drive,
    total_gb: input.total_gb,
    used_gb: input.used_gb,
    free_gb: input.free_gb,
    recorded_at: new Date().toISOString(),
    week_key: input.week_key || getIsoWeekKey(),
    source: input.source || 'manual',
  });

  if (!normalized) {
    throw new Error('유효하지 않은 HDD 스냅샷 데이터입니다.');
  }

  // Always persist locally so UI updates immediately
  const existingLocal = readLocalManualSnapshots();
  const mergedLocal = mergeSnapshots(existingLocal, [normalized]);
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_MANUAL_HDD_KEY, JSON.stringify(mergedLocal));
  }

  let savedToSupabase = false;
  if (isSupabaseConfigured && supabase) {
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session) {
      const { error } = await supabase
        .from('hdd_usage_snapshots')
        .upsert(normalized, { onConflict: 'host_name,drive,week_key' });
      if (!error) {
        savedToSupabase = true;
      }
    }
  }

  return { snapshot: normalized, savedToSupabase };
}

export function extractAvailableDrives(snapshots: HddUsageSnapshot[]): string[] {
  const set = new Set<string>();
  for (const s of snapshots) {
    if (s.drive) set.add(s.drive);
  }
  return Array.from(set).sort();
}

function getMonthKey(snapshot: HddUsageSnapshot): string {
  const d = new Date(snapshot.recorded_at);
  if (!Number.isNaN(d.getTime())) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }
  const match = snapshot.week_key.match(/^(\d{4})-W(\d{2})$/);
  if (match) {
    const year = Number(match[1]);
    const week = Number(match[2]);
    const approxDate = new Date(Date.UTC(year, 0, 1 + (week - 1) * 7));
    return `${approxDate.getUTCFullYear()}-${String(approxDate.getUTCMonth() + 1).padStart(2, '0')}`;
  }
  return snapshot.week_key.slice(0, 7);
}

export function aggregateHddStats(
  snapshots: HddUsageSnapshot[],
  selectedDrive: string,
  granularity: HddGranularity = 'weekly',
): HddPeriodStat[] {
  const byPeriod = new Map<string, HddUsageSnapshot[]>();

  for (const snap of snapshots) {
    if (selectedDrive !== 'ALL' && snap.drive !== selectedDrive) continue;
    const key = granularity === 'monthly' ? getMonthKey(snap) : snap.week_key;
    const list = byPeriod.get(key) ?? [];
    list.push(snap);
    byPeriod.set(key, list);
  }

  const periods = Array.from(byPeriod.keys()).sort();
  const result: HddPeriodStat[] = [];

  for (let i = 0; i < periods.length; i++) {
    const periodKey = periods[i];
    const items = byPeriod.get(periodKey) ?? [];

    // Per drive in the period (week or month), take the latest recorded snapshot
    const latestByDrive = new Map<string, HddUsageSnapshot>();
    for (const item of items) {
      const prev = latestByDrive.get(item.drive);
      if (!prev || new Date(item.recorded_at).getTime() >= new Date(prev.recorded_at).getTime()) {
        latestByDrive.set(item.drive, item);
      }
    }

    const driveSnapshots = Array.from(latestByDrive.values());
    const totalGb = Number(
      driveSnapshots.reduce((sum, s) => sum + s.total_gb, 0).toFixed(2),
    );
    const usedGb = Number(
      driveSnapshots.reduce((sum, s) => sum + s.used_gb, 0).toFixed(2),
    );
    const freeGb = Number(
      driveSnapshots.reduce((sum, s) => sum + s.free_gb, 0).toFixed(2),
    );

    const usedPercent = totalGb > 0 ? Number(((usedGb / totalGb) * 100).toFixed(1)) : 0;
    const freePercent = totalGb > 0 ? Number(((freeGb / totalGb) * 100).toFixed(1)) : 0;

    const latestItem = driveSnapshots.reduce((latest, cur) =>
      new Date(cur.recorded_at).getTime() > new Date(latest.recorded_at).getTime()
        ? cur
        : latest,
    );

    const prevStat = i > 0 ? result[i - 1] : null;
    const deltaUsedGb = prevStat
      ? Number((usedGb - prevStat.used_gb).toFixed(2))
      : null;

    result.push({
      period_key: periodKey,
      week_key: periodKey,
      drive: selectedDrive,
      total_gb: totalGb,
      used_gb: usedGb,
      free_gb: freeGb,
      used_percent: usedPercent,
      free_percent: freePercent,
      delta_used_gb: deltaUsedGb,
      recorded_at: latestItem.recorded_at,
      source: latestItem.source,
    });
  }

  return result;
}

export function aggregateWeeklyHddStats(
  snapshots: HddUsageSnapshot[],
  selectedDrive: string,
): HddPeriodStat[] {
  return aggregateHddStats(snapshots, selectedDrive, 'weekly');
}

export function buildPeriodBuckets(
  snapshots: HddUsageSnapshot[],
  selectedDrive: string,
  granularity: HddGranularity = 'weekly',
): {
  buckets: HddTimelineBucket[];
  actualStats: HddPeriodStat[];
} {
  const actualStats = aggregateHddStats(snapshots, selectedDrive, granularity);
  const statsMap = new Map<string, HddPeriodStat>();
  for (const stat of actualStats) {
    statsMap.set(stat.period_key, stat);
  }

  // 기준 시점: 최신 스냅샷의 recorded_at (없으면 현재 시각)
  let anchorDate = new Date();
  const validDates = snapshots
    .map((s) => new Date(s.recorded_at).getTime())
    .filter((t) => !Number.isNaN(t));
  if (validDates.length > 0) {
    anchorDate = new Date(Math.max(...validDates));
  }

  const keys: string[] = [];
  if (granularity === 'weekly') {
    // 최근 1년간 (52주) ISO 주차 슬롯 생성 (과거 -> 현재 오름차순)
    const seen = new Set<string>();
    for (let offset = 51; offset >= 0; offset--) {
      const d = new Date(anchorDate);
      d.setDate(d.getDate() - offset * 7);
      const wk = getIsoWeekKey(d);
      if (!seen.has(wk)) {
        seen.add(wk);
        keys.push(wk);
      }
    }
    // 혹시 52개 미만이면 하루씩 보정해 정확히 52주 확보
    let extraDays = 52 * 7;
    while (keys.length < 52) {
      extraDays += 7;
      const d = new Date(anchorDate);
      d.setDate(d.getDate() - extraDays);
      const wk = getIsoWeekKey(d);
      if (!seen.has(wk)) {
        seen.add(wk);
        keys.unshift(wk);
      }
    }
  } else {
    // 최근 3년간 (36개월) YYYY-MM 슬롯 생성 (과거 -> 현재 오름차순)
    const anchorYear = anchorDate.getFullYear();
    const anchorMonth = anchorDate.getMonth();
    for (let offset = 35; offset >= 0; offset--) {
      const d = new Date(anchorYear, anchorMonth - offset, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      keys.push(key);
    }
  }

  const buckets: HddTimelineBucket[] = keys.map((key) => {
    const found = statsMap.get(key);
    if (found) {
      return {
        period_key: key,
        used_gb: found.used_gb,
        free_gb: found.free_gb,
        total_gb: found.total_gb,
        has_data: true,
      };
    }
    return {
      period_key: key,
      used_gb: null,
      free_gb: null,
      total_gb: null,
      has_data: false,
    };
  });

  return { buckets, actualStats };
}
