import { useEffect, useMemo, useRef, useState } from 'react';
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
  focusLatestTrigger?: number;
  onAddNew?: () => void;
  onEditItem?: (item: ContentItem) => void;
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

export function AIPlayView({
  items,
  focusLatestTrigger = 0,
  onAddNew,
  onEditItem,
}: AIPlayViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedCardId, setHighlightedCardId] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  const sorted = useMemo(() => sortContentNewestFirst(items), [items]);
  const filtered = useMemo(
    () => filterContentItems(sorted, searchQuery),
    [sorted, searchQuery],
  );

  const newestItemId = sorted[0]?.id ?? null;

  useEffect(() => {
    if (!focusLatestTrigger) return;
    setSearchQuery('');

    let timerId: number | undefined;
    const rafId = window.requestAnimationFrame(() => {
      if (newestItemId) {
        const targetEl = document.getElementById(`app-lab-card-${newestItemId}`);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setHighlightedCardId(newestItemId);
          timerId = window.setTimeout(() => {
            setHighlightedCardId((curr) => (curr === newestItemId ? null : curr));
          }, 1800);
          return;
        }
      }
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [focusLatestTrigger, newestItemId]);

  return (
    <section ref={sectionRef} id="app-lab" className="menu-container-section">
      <div className="container">
        <ContainerHeader
          menu="App Lab"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddNew={onAddNew}
        >
          <HighlightGrid items={APP_LAB_HIGHLIGHTS} ariaLabel="App Lab 핵심 비전 및 실험 안내" />
        </ContainerHeader>

        {filtered.length === 0 ? (
          <EmptyFilterState onReset={() => setSearchQuery('')} />
        ) : (
          <div className="play-launcher-grid">
            {filtered.map((item) => {
              const thumbSrc = resolveAssetUrl(item.imageUrl || item.mediaUrl);
              const validExternalUrl = getValidExternalUrl(item.externalUrl);
              const isFocusHighlighted = highlightedCardId === item.id;
              return (
                <article
                  key={item.id}
                  id={`app-lab-card-${item.id}`}
                  className={`play-launcher-card ${isFocusHighlighted ? 'is-focus-highlight' : ''}`}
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
