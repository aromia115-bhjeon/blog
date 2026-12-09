import { useMemo, useState } from 'react';
import { APP_LAB_HIGHLIGHTS } from '../data/blogData';
import type { ContentItem } from '../types/blog';
import {
  filterContentItems,
  isRecentItem,
  resolveAssetUrl,
  sortContentNewestFirst,
} from '../utils/contentHelpers';
import { ContainerHeader } from './ContainerHeader';
import { EmptyFilterState } from './EmptyFilterState';
import { HighlightGrid } from './HighlightGrid';
import { MarkdownContent } from './MarkdownContent';
import './ContentContainers.css';

interface AIPlayViewProps {
  items: ContentItem[];
  onAddNew?: () => void;
  onEditItem?: (item: ContentItem) => void;
}

type Stone = null | 'B' | 'W';

function createEmptyBoard(): Stone[][] {
  return Array.from({ length: 9 }, () => Array<Stone>(9).fill(null));
}

function getValidExternalUrl(raw?: string | null): string | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function AIPlayView({ items, onAddNew, onEditItem }: AIPlayViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const sorted = useMemo(() => sortContentNewestFirst(items), [items]);
  const filtered = useMemo(
    () => filterContentItems(sorted, searchQuery),
    [sorted, searchQuery],
  );

  const [activeAppId, setActiveAppId] = useState<string>(filtered[0]?.id ?? '');
  const activeApp = filtered.find((i) => i.id === activeAppId) ?? filtered[0] ?? null;

  const [board, setBoard] = useState<Stone[][]>(createEmptyBoard);
  const [moveCount, setMoveCount] = useState(0);

  const handleCellClick = (r: number, c: number) => {
    if (board[r][c] !== null) return;
    const next = board.map((row) => [...row]);
    next[r][c] = 'B';

    const emptyCells: Array<[number, number]> = [];
    for (let rr = 0; rr < 9; rr += 1) {
      for (let cc = 0; cc < 9; cc += 1) {
        if (next[rr][cc] === null) emptyCells.push([rr, cc]);
      }
    }
    if (emptyCells.length > 0) {
      const centerPreferred = emptyCells.sort((a, b) => {
        const distA = Math.abs(a[0] - 4) + Math.abs(a[1] - 4);
        const distB = Math.abs(b[0] - 4) + Math.abs(b[1] - 4);
        return distA - distB;
      });
      const [aiR, aiC] = centerPreferred[0];
      next[aiR][aiC] = 'W';
    }
    setBoard(next);
    setMoveCount((prev) => prev + 2);
  };

  return (
    <section id="app-lab" className="menu-container-section">
      <div className="container">
        <ContainerHeader
          menu="App Lab"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddNew={onAddNew}
        >
          <HighlightGrid items={APP_LAB_HIGHLIGHTS} ariaLabel="App Lab 핵심 비전 및 실험 안내" />
        </ContainerHeader>

        <div className="ai-play-stage">
          <div className="item-meta-bar">
            <div className="item-meta-left">
              <span className="post-category">Interactive Live Stage</span>
              <strong>{activeApp ? activeApp.title : 'AI 바둑 (9x9 AI Go)'}</strong>
            </div>
            {activeApp?.demoType !== 'python-edu' && (
              <button
                type="button"
                className="card-edit-btn"
                onClick={() => {
                  setBoard(createEmptyBoard());
                  setMoveCount(0);
                }}
              >
                대국 초기화 ↻
              </button>
            )}
          </div>

          {activeApp?.demoType === 'python-edu' ? (
            <div
              style={{
                padding: 20,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-subtle)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.86rem',
              }}
            >
              <div># Python AI 기초 실습 스테이지</div>
              <div>def greet_creator(name: str) -&gt; str:</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;return f&quot;Hello, &#123;name&#125;! Ready to build with AI.&quot;</div>
              <div style={{ marginTop: 10, color: 'var(--accent-primary)' }}>
                &gt;&gt;&gt; Output: Hello, Aromia! Ready to build with AI.
              </div>
            </div>
          ) : activeApp && activeApp.demoType !== 'ai-go' && resolveAssetUrl(activeApp.imageUrl || activeApp.mediaUrl) ? (
            <div className="app-lab-stage-preview">
              <img
                src={resolveAssetUrl(activeApp.imageUrl || activeApp.mediaUrl)}
                alt={activeApp.title}
                className="app-lab-stage-img"
              />
            </div>
          ) : (
            <div className="ai-go-board-wrap">
              <div className="ai-go-grid" role="grid" aria-label="9x9 AI 바둑 라이브 대국판">
                {board.map((row, r) =>
                  row.map((cell, c) => (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      className="ai-go-cell"
                      onClick={() => handleCellClick(r, c)}
                      aria-label={`${r + 1}행 ${c + 1}열 ${
                        cell === 'B' ? '흑돌' : cell === 'W' ? '백돌' : '빈 칸'
                      }`}
                    >
                      {cell && (
                        <span className={`ai-go-stone ${cell === 'B' ? 'black' : 'white'}`} />
                      )}
                    </button>
                  )),
                )}
              </div>
              <div>
                <h2 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>9x9 AI 바둑 라이브 데모</h2>
                <p className="preline-text" style={{ margin: '0 0 12px', color: 'var(--text-secondary)' }}>
                  원하는 교차점을 클릭하면 흑돌(사용자) 착수 후 AI 백돌이 중앙 전략을 우선으로
                  응수합니다.
                </p>
                <span className="post-status">현재 진행 수순: {moveCount}수</span>
              </div>
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <EmptyFilterState onReset={() => setSearchQuery('')} />
        ) : (
        <div className="play-launcher-grid">
          {filtered.map((item) => {
            const thumbSrc = resolveAssetUrl(item.imageUrl || item.mediaUrl);
            const validExternalUrl = getValidExternalUrl(item.externalUrl);
            return (
              <article
                key={item.id}
                className={`play-launcher-card ${activeApp?.id === item.id ? 'is-active' : ''}`}
              >
                {thumbSrc && (
                  <div className="app-lab-card-thumb">
                    <img src={thumbSrc} alt={`${item.title} 썸네일`} loading="lazy" />
                  </div>
                )}
                <div className="item-meta-bar">
                  <div className="item-meta-left">
                    <span className="item-step-label">No: {item.step}</span>
                    {isRecentItem(item.createdAt) && <span className="workflow-new-badge">최신</span>}
                  </div>
                  {onEditItem && (
                    <button
                      type="button"
                      className="card-edit-btn"
                      onClick={() => onEditItem(item)}
                    >
                      수정
                    </button>
                  )}
                </div>
                <h3 style={{ margin: 0, fontSize: '1.12rem' }}>{item.title}</h3>
                <MarkdownContent text={item.description} />
                <div className="music-track-actions">
                  {validExternalUrl ? (
                    <a
                      href={validExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                      onClick={() => setActiveAppId(item.id)}
                    >
                      라이브 스테이지 실행 ↗
                    </a>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn-primary"
                        disabled
                        aria-disabled="true"
                        style={{ opacity: 0.55, cursor: 'not-allowed' }}
                      >
                        라이브 스테이지 실행
                      </button>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        외부 링크가 등록되지 않았습니다.
                      </span>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
}
