import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  buildPeriodBuckets,
  extractAvailableDrives,
  fetchHddSnapshots,
  getIsoWeekKey,
  mergeHddSnapshotsByDriveAndBucket,
  saveManualHddSnapshot,
} from '../services/hddService';
import type { HddGranularity, HddUsageSnapshot, ThemeMode } from '../types/blog';

Chart.register(
  LineController,
  BarController,
  LineElement,
  BarElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
  Tooltip,
  Legend,
);

type HddChartType = 'line' | 'bar';
type HddRangeMode = 'active' | 'full';

interface HddUsageChartProps {
  theme: ThemeMode;
  canWrite?: boolean;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function HddUsageChart({ theme, canWrite = false }: HddUsageChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const [snapshots, setSnapshots] = useState<HddUsageSnapshot[]>([]);
  const [dataOrigin, setDataOrigin] = useState<'supabase' | 'local-json'>('local-json');
  const [loading, setLoading] = useState(true);
  const [selectedDrive, setSelectedDrive] = useState<string>('ALL');
  const [granularity, setGranularity] = useState<HddGranularity>('weekly');
  const [chartType, setChartType] = useState<HddChartType>('line');
  const [rangeMode, setRangeMode] = useState<HddRangeMode>('active');
  const [startBucket, setStartBucket] = useState<string>('');
  const [endBucket, setEndBucket] = useState<string>('');

  // Admin manual check modal state
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [formDrive, setFormDrive] = useState('C:');
  const [formTotalGb, setFormTotalGb] = useState('931.5');
  const [formUsedGb, setFormUsedGb] = useState('555.0');
  const [formSaving, setFormSaving] = useState(false);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const res = await fetchHddSnapshots();
      if (!active) return;
      setSnapshots(res.snapshots);
      setDataOrigin(res.origin);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const availableDrives = useMemo(() => extractAvailableDrives(snapshots), [snapshots]);

  const { buckets, actualStats } = useMemo(
    () => buildPeriodBuckets(snapshots, selectedDrive, granularity),
    [snapshots, selectedDrive, granularity],
  );

  // Reset start/end filter when granularity or drive changes
  useEffect(() => {
    setStartBucket('');
    setEndBucket('');
  }, [granularity, selectedDrive]);

  const filteredActualStats = useMemo(() => {
    return actualStats.filter((stat) => {
      if (startBucket && stat.period_key < startBucket) return false;
      if (endBucket && stat.period_key > endBucket) return false;
      return true;
    });
  }, [actualStats, startBucket, endBucket]);

  const chartPoints = useMemo(() => {
    if (rangeMode === 'active') {
      return filteredActualStats.map((stat) => ({
        period_key: stat.period_key,
        used_gb: stat.used_gb as number | null,
        free_gb: stat.free_gb as number | null,
        total_gb: stat.total_gb as number | null,
        has_data: true,
      }));
    }
    return buckets.filter((b) => {
      if (startBucket && b.period_key < startBucket) return false;
      if (endBucket && b.period_key > endBucket) return false;
      return true;
    });
  }, [rangeMode, buckets, filteredActualStats, startBucket, endBucket]);

  const latestStat =
    filteredActualStats.length > 0
      ? filteredActualStats[filteredActualStats.length - 1]
      : null;
  const totalSlots = granularity === 'weekly' ? 52 : 36;
  const unitLabel = granularity === 'weekly' ? '주' : '개월';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || chartPoints.length === 0) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const isDark = theme === 'dark';
    const textColor = isDark ? '#94a3b8' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(100, 116, 139, 0.16)';

    const labels = chartPoints.map((b) => b.period_key);
    const usedSeries = chartPoints.map((b) => b.used_gb);
    const freeSeries = chartPoints.map((b) => b.free_gb);

    const commonOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: reducedMotion ? (false as const) : { duration: 400 },
      interaction: {
        mode: 'index' as const,
        intersect: false,
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: textColor,
            autoSkip: true,
            maxTicksLimit: granularity === 'weekly' ? 10 : 12,
            maxRotation: 0,
            font: { size: 11, weight: 500 },
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: gridColor },
          ticks: {
            color: textColor,
            font: { size: 11 },
            callback: (val: string | number) => `${val} GB`,
          },
        },
      },
      plugins: {
        legend: {
          position: 'top' as const,
          align: 'end' as const,
          labels: {
            color: textColor,
            boxWidth: 10,
            usePointStyle: true,
            pointStyle: 'circle',
            font: { size: 12, weight: 500 },
          },
        },
        tooltip: {
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.96)',
          titleColor: isDark ? '#f8fafc' : '#0f172a',
          bodyColor: isDark ? '#e2e8f0' : '#1e293b',
          borderColor: isDark ? 'rgba(148, 163, 184, 0.3)' : 'rgba(15, 23, 42, 0.14)',
          borderWidth: 1,
          padding: 10,
          callbacks: {
            title: (items: Array<{ label?: string }>) => items[0]?.label ?? '',
            label: (ctx: { dataIndex: number; dataset: { label?: string }; parsed: { y: number | null } }) => {
              const point = chartPoints[ctx.dataIndex];
              if (!point?.has_data || ctx.parsed.y === null) {
                return ` ${ctx.dataset.label}: 기록 없음`;
              }
              return ` ${ctx.dataset.label}: ${Number(ctx.parsed.y).toLocaleString()} GB`;
            },
          },
        },
      },
    };

    if (chartType === 'line') {
      const lineConfig: ChartConfiguration<'line'> = {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: '사용량 (GB)',
              data: usedSeries,
              borderColor: isDark ? '#60a5fa' : '#2563eb',
              backgroundColor: isDark ? 'rgba(96, 165, 250, 0.18)' : 'rgba(37, 99, 235, 0.14)',
              borderWidth: 2.5,
              tension: 0.3,
              fill: true,
              spanGaps: false,
              pointRadius: 3.5,
              pointHoverRadius: 6,
            },
            {
              label: '잔여 용량 (GB)',
              data: freeSeries,
              borderColor: isDark ? '#34d399' : '#10b981',
              backgroundColor: isDark ? 'rgba(52, 211, 153, 0.12)' : 'rgba(16, 185, 129, 0.1)',
              borderWidth: 2.5,
              tension: 0.3,
              fill: true,
              spanGaps: false,
              pointRadius: 3.5,
              pointHoverRadius: 6,
            },
          ],
        },
        options: commonOptions,
      };
      chartRef.current = new Chart(canvas, lineConfig);
    } else {
      const barConfig: ChartConfiguration<'bar'> = {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: '사용량 (GB)',
              data: usedSeries,
              backgroundColor: isDark ? 'rgba(96, 165, 250, 0.8)' : 'rgba(37, 99, 235, 0.82)',
              borderRadius: 4,
            },
            {
              label: '잔여 용량 (GB)',
              data: freeSeries,
              backgroundColor: isDark ? 'rgba(52, 211, 153, 0.78)' : 'rgba(16, 185, 129, 0.78)',
              borderRadius: 4,
            },
          ],
        },
        options: commonOptions,
      };
      chartRef.current = new Chart(canvas, barConfig);
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [theme, granularity, chartType, rangeMode, chartPoints, reducedMotion]);

  const handleManualSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const total = Number(formTotalGb);
    const used = Number(formUsedGb);
    if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(used) || used < 0 || used > total) {
      setFormMessage('전체 용량(>0)과 사용량(0 ~ 전체 용량)을 올바르게 입력해 주세요.');
      return;
    }

    const free = Number((total - used).toFixed(2));
    setFormSaving(true);
    setFormMessage(null);
    try {
      const { snapshot, savedToSupabase } = await saveManualHddSnapshot({
        drive: formDrive,
        total_gb: total,
        used_gb: used,
        free_gb: free,
        week_key: getIsoWeekKey(),
        source: 'manual',
      });
      const res = await fetchHddSnapshots();
      setSnapshots(res.snapshots);
      setDataOrigin(res.origin);
      setFormMessage(
        savedToSupabase
          ? `${snapshot.drive} (${snapshot.week_key}) 스냅샷을 Supabase에 저장했습니다.`
          : `${snapshot.drive} (${snapshot.week_key}) 스냅샷을 로컬 브라우저에 반영했습니다.`,
      );
    } catch (err) {
      setFormMessage(err instanceof Error ? err.message : '저장에 실패했습니다.');
    } finally {
      setFormSaving(false);
    }
  };

  const handleJsonImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as HddUsageSnapshot[];
      if (!Array.isArray(parsed)) throw new Error('배열 형식의 JSON 파일이 아닙니다.');
      const incoming: HddUsageSnapshot[] = [];
      for (const item of parsed) {
        if (!item.drive || typeof item.total_gb !== 'number') continue;
        incoming.push({
          host_name: item.host_name || 'BHJEON-PC',
          drive: String(item.drive).toUpperCase().endsWith(':')
            ? String(item.drive).toUpperCase()
            : `${String(item.drive).toUpperCase()}:`,
          total_gb: Number(item.total_gb),
          used_gb: Number(item.used_gb ?? 0),
          free_gb: Number(item.free_gb ?? Math.max(0, Number(item.total_gb) - Number(item.used_gb ?? 0))),
          recorded_at: item.recorded_at || new Date().toISOString(),
          week_key: item.week_key || getIsoWeekKey(),
          source: item.source === 'scheduled' ? 'scheduled' : 'manual',
        });
      }
      const merged = mergeHddSnapshotsByDriveAndBucket(snapshots, incoming);
      for (const snap of incoming) {
        await saveManualHddSnapshot(snap);
      }
      setSnapshots(merged);
      setFormMessage(`${incoming.length}건의 스냅샷을 (드라이브, 기간) 기준으로 병합 반영했습니다.`);
    } catch (err) {
      setFormMessage(err instanceof Error ? err.message : 'JSON 파일을 읽지 못했습니다.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="chart-panel hdd-panel">
      <div className="chart-panel-header">
        <div>
          <div className="hdd-title-row">
            <h3 className="chart-panel-title">PC HDD 사용 추이 &amp; 잔여 용량</h3>
            <span className="hdd-coverage-badge">
              데이터 보유: {filteredActualStats.length}
              {unitLabel}
              {rangeMode === 'full' ? ` / ${totalSlots}${unitLabel}` : ''}
            </span>
          </div>
          <p className="chart-panel-sub">
            {rangeMode === 'active'
              ? `최근 기록 (${filteredActualStats.length}${unitLabel})`
              : granularity === 'weekly'
                ? '주별 (최근 1년 · 52주)'
                : '월별 (최근 3년 · 36개월)'}{' '}
            {startBucket || endBucket
              ? `· 구간 ${startBucket || '처음'} ~ ${endBucket || '최신'} `
              : ''}
            · {dataOrigin === 'supabase' ? 'Supabase 실시간 연동' : '로컬 스냅샷 기준'}
          </p>
        </div>

        <div className="hdd-header-controls">
          <div className="chart-toggle-group" role="tablist" aria-label="드라이브 선택">
            <button
              type="button"
              role="tab"
              aria-selected={selectedDrive === 'ALL'}
              className={`chart-toggle-btn ${selectedDrive === 'ALL' ? 'is-active' : ''}`}
              onClick={() => setSelectedDrive('ALL')}
            >
              전체
            </button>
            {availableDrives.map((drive) => (
              <button
                key={drive}
                type="button"
                role="tab"
                aria-selected={selectedDrive === drive}
                className={`chart-toggle-btn ${selectedDrive === drive ? 'is-active' : ''}`}
                onClick={() => setSelectedDrive(drive)}
              >
                {drive}
              </button>
            ))}
          </div>

          <div className="chart-toggle-group" role="group" aria-label="집계 단위 선택">
            <button
              type="button"
              aria-pressed={granularity === 'weekly'}
              className={`chart-toggle-btn ${granularity === 'weekly' ? 'is-active' : ''}`}
              onClick={() => setGranularity('weekly')}
            >
              주별
            </button>
            <button
              type="button"
              aria-pressed={granularity === 'monthly'}
              className={`chart-toggle-btn ${granularity === 'monthly' ? 'is-active' : ''}`}
              onClick={() => setGranularity('monthly')}
            >
              월별
            </button>
          </div>

          <div className="chart-toggle-group" role="group" aria-label="보기 범위 선택">
            <button
              type="button"
              aria-pressed={rangeMode === 'active'}
              className={`chart-toggle-btn ${rangeMode === 'active' ? 'is-active' : ''}`}
              onClick={() => setRangeMode('active')}
            >
              최근 기록
            </button>
            <button
              type="button"
              aria-pressed={rangeMode === 'full'}
              className={`chart-toggle-btn ${rangeMode === 'full' ? 'is-active' : ''}`}
              onClick={() => setRangeMode('full')}
            >
              전체 기간
            </button>
          </div>

          {actualStats.length > 1 && (
            <div className="hdd-period-filter" aria-label="기간 범위 필터">
              <select
                aria-label="시작 기간"
                className="hdd-period-select"
                value={startBucket}
                onChange={(e) => setStartBucket(e.target.value)}
              >
                <option value="">시작 전체</option>
                {actualStats.map((s) => (
                  <option key={`start-${s.period_key}`} value={s.period_key}>
                    {s.period_key}
                  </option>
                ))}
              </select>
              <span className="hdd-period-sep">~</span>
              <select
                aria-label="종료 기간"
                className="hdd-period-select"
                value={endBucket}
                onChange={(e) => setEndBucket(e.target.value)}
              >
                <option value="">종료 최신</option>
                {actualStats.map((s) => (
                  <option key={`end-${s.period_key}`} value={s.period_key}>
                    {s.period_key}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="chart-toggle-group" role="group" aria-label="그래프 형식 선택">
            <button
              type="button"
              aria-pressed={chartType === 'line'}
              className={`chart-toggle-btn ${chartType === 'line' ? 'is-active' : ''}`}
              onClick={() => setChartType('line')}
            >
              선형
            </button>
            <button
              type="button"
              aria-pressed={chartType === 'bar'}
              className={`chart-toggle-btn ${chartType === 'bar' ? 'is-active' : ''}`}
              onClick={() => setChartType('bar')}
            >
              막대
            </button>
          </div>

          {canWrite && (
            <button
              type="button"
              className="btn-primary hdd-check-btn"
              onClick={() => {
                setFormMessage(null);
                setManualModalOpen((prev) => !prev);
              }}
            >
              지금 잔여 용량 점검
            </button>
          )}
        </div>
      </div>

      {/* KPI 요약 카드 */}
      {latestStat ? (
        <div className="hdd-kpi-grid">
          <div className="hdd-kpi-card">
            <span className="hdd-kpi-label">잔여 용량</span>
            <strong className="hdd-kpi-value">{latestStat.free_gb.toLocaleString()} GB</strong>
            <span className="hdd-kpi-sub">잔여율 {latestStat.free_percent}%</span>
          </div>

          <div className="hdd-kpi-card">
            <span className="hdd-kpi-label">사용률</span>
            <strong className="hdd-kpi-value">{latestStat.used_percent}%</strong>
            <span className="hdd-kpi-sub">
              {latestStat.used_gb.toLocaleString()} / {latestStat.total_gb.toLocaleString()} GB
            </span>
          </div>

          <div className="hdd-kpi-card">
            <span className="hdd-kpi-label">
              {granularity === 'weekly' ? '전주 대비 변화' : '전월 대비 변화'}
            </span>
            <strong
              className={`hdd-kpi-value ${
                latestStat.delta_used_gb !== null && latestStat.delta_used_gb > 0
                  ? 'is-increase'
                  : latestStat.delta_used_gb !== null && latestStat.delta_used_gb < 0
                    ? 'is-decrease'
                    : ''
              }`}
            >
              {latestStat.delta_used_gb === null
                ? granularity === 'weekly'
                  ? '기준 주차'
                  : '기준 월'
                : `${latestStat.delta_used_gb > 0 ? '+' : ''}${latestStat.delta_used_gb} GB`}
            </strong>
            <span className="hdd-kpi-sub">{latestStat.period_key} 기준</span>
          </div>

          <div className="hdd-kpi-card">
            <span className="hdd-kpi-label">마지막 점검 시각</span>
            <strong className="hdd-kpi-value hdd-kpi-time">
              {formatDateTime(latestStat.recorded_at)}
            </strong>
            <span className="hdd-kpi-sub">
              {latestStat.source === 'manual' ? '수동 점검' : '주간 자동 점검'}
            </span>
          </div>
        </div>
      ) : (
        <p className="chart-panel-sub">
          {loading ? 'HDD 스냅샷을 불러오는 중입니다...' : '표시할 HDD 스냅샷이 없습니다.'}
        </p>
      )}

      {/* 관리자 수동 점검 패널 */}
      {canWrite && manualModalOpen && (
        <form className="hdd-manual-panel" onSubmit={(e) => void handleManualSubmit(e)}>
          <div className="hdd-manual-header">
            <strong>수동 점검 기록 &amp; 로컬 수집기 안내</strong>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: '0.76rem' }}
              onClick={() => fileInputRef.current?.click()}
            >
              hdd-usage.json 가져오기
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={(e) => void handleJsonImport(e)}
            />
          </div>

          <p className="hdd-manual-hint">
            PC에서 즉시 수집하려면 프로젝트 루트의 <code>check-hdd-now.bat</code>를 실행하거나,
            아래 양식으로 현재 용량을 직접 기록하세요.
          </p>

          <div className="hdd-manual-fields">
            <label className="hdd-field">
              <span>드라이브</span>
              <input
                type="text"
                value={formDrive}
                onChange={(e) => setFormDrive(e.target.value)}
                placeholder="C:"
                required
              />
            </label>
            <label className="hdd-field">
              <span>전체 용량 (GB)</span>
              <input
                type="number"
                step="0.01"
                value={formTotalGb}
                onChange={(e) => setFormTotalGb(e.target.value)}
                required
              />
            </label>
            <label className="hdd-field">
              <span>사용 용량 (GB)</span>
              <input
                type="number"
                step="0.01"
                value={formUsedGb}
                onChange={(e) => setFormUsedGb(e.target.value)}
                required
              />
            </label>
            <button type="submit" className="btn-primary" disabled={formSaving}>
              {formSaving ? '저장 중...' : '스냅샷 기록'}
            </button>
          </div>

          {formMessage && <p className="hdd-manual-msg">{formMessage}</p>}
        </form>
      )}

      {/* 주별 추이 차트 */}
      <div className="chart-canvas-wrap hdd-canvas-wrap">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Windows PC 주별 HDD 사용량 및 잔여 용량 추이 차트"
        />
      </div>
    </div>
  );
}
