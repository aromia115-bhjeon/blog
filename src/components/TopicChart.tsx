import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArcElement,
  Chart,
  DoughnutController,
  Filler,
  Legend,
  LineElement,
  PointElement,
  RadarController,
  RadialLinearScale,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';
import { ARCHIVE_CATEGORIES, STACK_RADAR_DATA } from '../data/blogData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import type { ActiveMenu, ContentCategory, ContentItem, ThemeMode } from '../types/blog';
import { getCategoryItemCounts } from '../utils/contentHelpers';

Chart.register(
  ArcElement,
  DoughnutController,
  RadarController,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
);

type ChartView = 'categories' | 'capabilities';

interface TopicChartProps {
  theme: ThemeMode;
  selectedCategoryId: string | null;
  items?: ContentItem[];
  onSelectMenu?: (menu: ActiveMenu) => void;
}

const CAPABILITY_MENU_MAP: ReadonlyArray<ActiveMenu> = [
  'Artworks',
  'Notes',
  'App Lab',
  'Cinema',
  'Profile',
];

const DOUGHNUT_BASE_COLORS = [
  '#2563eb',
  '#3b82f6',
  '#60a5fa',
  '#64748b',
  '#475569',
  '#94a3b8',
  '#1d4ed8',
  '#334155',
];

export function TopicChart({
  theme,
  selectedCategoryId,
  items = [],
  onSelectMenu,
}: TopicChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const [chartView, setChartView] = useState<ChartView>('categories');
  const reducedMotion = usePrefersReducedMotion();
  const categoryCounts = useMemo(() => getCategoryItemCounts(items), [items]);

  const legendItems = useMemo(() => {
    const counts = ARCHIVE_CATEGORIES.map(
      (c) => categoryCounts[c.label as ContentCategory] ?? 0,
    );
    const total = counts.reduce((sum, val) => sum + val, 0);
    const isDark = theme === 'dark';

    return ARCHIVE_CATEGORIES.map((cat, idx) => {
      const count = counts[idx];
      const percent = total > 0 ? ((count / total) * 100).toFixed(1).replace(/\.0$/, '') : '0';
      const color = !selectedCategoryId
        ? DOUGHNUT_BASE_COLORS[idx % DOUGHNUT_BASE_COLORS.length]
        : cat.id === selectedCategoryId
          ? '#2563eb'
          : isDark
            ? 'rgba(148, 163, 184, 0.22)'
            : 'rgba(148, 163, 184, 0.35)';

      return {
        id: cat.id,
        label: cat.label,
        count,
        percent,
        color,
      };
    });
  }, [categoryCounts, selectedCategoryId, theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const isDark = theme === 'dark';
    const textColor = isDark ? '#94a3b8' : '#475569';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(100, 116, 139, 0.2)';
    const surfaceBorder = isDark ? '#111827' : '#ffffff';

    if (chartView === 'categories') {
      const counts = legendItems.map((entry) => entry.count);
      const total = counts.reduce((sum, val) => sum + val, 0);
      const formatPercent = (count: number) =>
        total > 0 ? ((count / total) * 100).toFixed(1).replace(/\.0$/, '') : '0';

      const doughnutConfig: ChartConfiguration<'doughnut'> = {
        type: 'doughnut',
        data: {
          labels: legendItems.map((entry) => entry.label),
          datasets: [
            {
              label: '카테고리 비중',
              data: counts,
              backgroundColor: legendItems.map((entry) => entry.color),
              borderColor: surfaceBorder,
              borderWidth: 2,
              hoverOffset: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: reducedMotion ? false : { duration: 450 },
          cutout: '62%',
          onHover: (event, elements) => {
            const target = event.native?.target as HTMLCanvasElement | null;
            if (target) {
              target.style.cursor = elements.length > 0 && onSelectMenu ? 'pointer' : 'default';
            }
          },
          onClick: (_event, elements) => {
            if (!elements.length || !onSelectMenu) return;
            const idx = elements[0].index;
            const targetMenu = ARCHIVE_CATEGORIES[idx]?.label as ActiveMenu | undefined;
            if (targetMenu) {
              onSelectMenu(targetMenu);
            }
          },
          plugins: {
            legend: {
              display: false,
            },
            tooltip: {
              backgroundColor: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.96)',
              titleColor: isDark ? '#f8fafc' : '#0f172a',
              bodyColor: isDark ? '#e2e8f0' : '#1e293b',
              footerColor: isDark ? '#93c5fd' : '#2563eb',
              borderColor: isDark ? 'rgba(148, 163, 184, 0.3)' : 'rgba(15, 23, 42, 0.14)',
              borderWidth: 1,
              padding: 10,
              displayColors: true,
              callbacks: {
                title: () => '',
                label: (ctx) => {
                  const rawLabel = ARCHIVE_CATEGORIES[ctx.dataIndex]?.label ?? String(ctx.label);
                  const count = Number(ctx.parsed ?? 0);
                  return ` ${rawLabel}: ${count}건 (${formatPercent(count)}%)`;
                },
                afterLabel: (ctx) => {
                  if (!onSelectMenu) return '';
                  const rawLabel = ARCHIVE_CATEGORIES[ctx.dataIndex]?.label;
                  return rawLabel ? ` 클릭하여 ${rawLabel}로 이동` : '';
                },
              },
            },
          },
        },
      };

      chartRef.current = new Chart(canvas, doughnutConfig);
    } else {
      const radarConfig: ChartConfiguration<'radar'> = {
        type: 'radar',
        data: {
          labels: STACK_RADAR_DATA.labels,
          datasets: [
            {
              label: '활용 비중 및 숙련도',
              data: STACK_RADAR_DATA.values,
              backgroundColor: isDark
                ? 'rgba(59, 130, 246, 0.22)'
                : 'rgba(37, 99, 235, 0.16)',
              borderColor: isDark ? '#3b82f6' : '#2563eb',
              borderWidth: 2,
              pointBackgroundColor: isDark ? '#60a5fa' : '#2563eb',
              pointRadius: 3.5,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: reducedMotion ? false : { duration: 450 },
          onHover: (event, elements) => {
            const target = event.native?.target as HTMLCanvasElement | null;
            if (target) {
              target.style.cursor = elements.length > 0 && onSelectMenu ? 'pointer' : 'default';
            }
          },
          onClick: (_event, elements) => {
            if (!elements.length || !onSelectMenu) return;
            const idx = elements[0].index;
            const targetMenu = CAPABILITY_MENU_MAP[idx];
            if (targetMenu) {
              onSelectMenu(targetMenu);
            }
          },
          scales: {
            r: {
              min: 0,
              max: 100,
              ticks: {
                display: false,
                stepSize: 25,
              },
              grid: { color: gridColor },
              angleLines: { color: gridColor },
              pointLabels: {
                color: textColor,
                font: { size: 12, weight: 600 },
              },
            },
          },
          plugins: {
            legend: {
              display: false,
            },
            tooltip: {
              backgroundColor: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.96)',
              titleColor: isDark ? '#f8fafc' : '#0f172a',
              bodyColor: isDark ? '#e2e8f0' : '#1e293b',
              borderColor: isDark ? 'rgba(148, 163, 184, 0.3)' : 'rgba(15, 23, 42, 0.14)',
              borderWidth: 1,
              padding: 10,
              callbacks: {
                afterLabel: (ctx) => {
                  if (!onSelectMenu) return '';
                  const targetMenu = CAPABILITY_MENU_MAP[ctx.dataIndex];
                  return targetMenu ? ` 클릭하여 ${targetMenu}로 이동` : '';
                },
              },
            },
          },
        },
      };

      chartRef.current = new Chart(canvas, radarConfig);
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [theme, chartView, selectedCategoryId, reducedMotion, legendItems, onSelectMenu]);

  return (
    <div className="chart-panel">
      <div className="chart-panel-header">
        <div>
          <h3 className="chart-panel-title">아카이브 &amp; 역량 시각화</h3>
          <p className="chart-panel-sub">
            {chartView === 'categories'
              ? '5대 콘텐츠 카테고리의 주제 분포 (Chart.js Doughnut)'
              : '생성형 AI 및 웹 개발 핵심 영역 (Chart.js Radar)'}
          </p>
        </div>

        <div className="chart-toggle-group" role="tablist" aria-label="차트 보기 전환">
          <button
            type="button"
            role="tab"
            aria-selected={chartView === 'categories'}
            className={`chart-toggle-btn ${chartView === 'categories' ? 'is-active' : ''}`}
            onClick={() => setChartView('categories')}
          >
            카테고리 분포
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={chartView === 'capabilities'}
            className={`chart-toggle-btn ${chartView === 'capabilities' ? 'is-active' : ''}`}
            onClick={() => setChartView('capabilities')}
          >
            핵심 역량
          </button>
        </div>
      </div>

      <div className="chart-canvas-wrap">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={
            chartView === 'categories'
              ? '원형 그래프 조각을 클릭하면 해당 카테고리로 이동합니다. 블로그 5대 콘텐츠 카테고리 분포 도넛 차트'
              : '핵심 역량 포인트를 클릭하면 관련 섹션으로 이동합니다. 생성형 AI 및 웹 개발 역량 레이더 차트'
          }
        />
      </div>

      {chartView === 'categories' && (
        <ul className="chart-legend-list" aria-label="5대 카테고리 분포 범례">
          {legendItems.map((entry) => (
            <li key={entry.id} className="chart-legend-item">
              <button
                type="button"
                className="chart-legend-btn"
                onClick={() => onSelectMenu?.(entry.label as ActiveMenu)}
                aria-label={`${entry.label} 섹션으로 이동 (${entry.count}건, ${entry.percent}%)`}
              >
                <span
                  className="chart-legend-dot"
                  style={{ backgroundColor: entry.color }}
                  aria-hidden="true"
                />
                <span className="chart-legend-text">
                  {entry.label} ({entry.count}건 · {entry.percent}%)
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="sr-only">
        {chartView === 'categories'
          ? legendItems.map((entry) => `${entry.label} ${entry.count}건 (${entry.percent}%)`).join(', ')
          : STACK_RADAR_DATA.labels.map(
              (label, i) => `${label} ${STACK_RADAR_DATA.values[i]}점`,
            ).join(', ')}
      </p>
    </div>
  );
}
