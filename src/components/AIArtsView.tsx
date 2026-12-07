import { useEffect, useMemo, useState } from 'react';
import { AI_ARTS_HIGHLIGHTS } from '../data/blogData';
import type { ContentItem } from '../types/blog';
import {
  filterContentItems,
  isRecentItem,
  resolveAssetUrl,
  sortContentNewestFirst,
} from '../utils/contentHelpers';
import { AIArtDetailModal } from './AIArtDetailModal';
import { ContainerHeader } from './ContainerHeader';
import { EmptyFilterState } from './EmptyFilterState';
import { HighlightGrid } from './HighlightGrid';
import './ContentContainers.css';

interface AIArtsViewProps {
  items: ContentItem[];
  onAddNew?: () => void;
  onEditItem?: (item: ContentItem) => void;
}

export function AIArtsView({ items, onAddNew, onEditItem }: AIArtsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalItem, setModalItem] = useState<ContentItem | null>(null);
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setFailedImageIds({});
  }, [items]);

  const sorted = useMemo(() => sortContentNewestFirst(items), [items]);
  const filtered = useMemo(
    () => filterContentItems(sorted, searchQuery),
    [sorted, searchQuery],
  );

  return (
    <section id="artworks" className="menu-container-section">
      <div className="container">
        <ContainerHeader
          menu="Artworks"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddNew={onAddNew}
        >
          <HighlightGrid items={AI_ARTS_HIGHLIGHTS} ariaLabel="Artworks 핵심 미학 및 큐레이션 기준" />
        </ContainerHeader>

        {filtered.length === 0 ? (
          <EmptyFilterState onReset={() => setSearchQuery('')} />
        ) : (
          <div className="arts-gallery-grid">
            {filtered.map((item) => {
              const imgSrc = resolveAssetUrl(item.imageUrl || item.mediaUrl);
              const isBroken = Boolean(imgSrc && failedImageIds[item.id]);
              return (
                <article
                  key={item.id}
                  className="art-card"
                  onClick={() => setModalItem(item)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setModalItem(item);
                    }
                  }}
                >
                  <div className="art-card-media">
                    {imgSrc && !isBroken ? (
                      <img
                        src={imgSrc}
                        alt={item.title}
                        className="art-card-img"
                        loading="lazy"
                        onError={() =>
                          setFailedImageIds((prev) => ({ ...prev, [item.id]: true }))
                        }
                      />
                    ) : (
                      <div className="art-card-placeholder">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
                          <span>
                            {isBroken
                              ? "로컬 원본 파일이 필요한 항목입니다. '수정'에서 파일을 다시 선택하거나 원본 파일이 있는 PC에서 동기화하세요."
                              : '등록된 이미지가 없습니다'}
                          </span>
                          {onEditItem && (
                            <button
                              type="button"
                              className="card-edit-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditItem(item);
                              }}
                            >
                              {isBroken ? '이미지 다시 등록' : '이미지 등록'}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="art-card-overlay">
                    <div className="art-overlay-meta">
                      <div className="item-meta-left">
                        <span className="art-overlay-step">No: {item.step}</span>
                        {isRecentItem(item.createdAt) && (
                          <span className="workflow-new-badge">최신</span>
                        )}
                      </div>
                      {onEditItem && (
                        <button
                          type="button"
                          className="art-overlay-edit-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditItem(item);
                          }}
                        >
                          수정
                        </button>
                      )}
                    </div>
                    <h2 className="art-overlay-title">{item.title}</h2>
                    <span className="art-overlay-artist">by {item.artist || 'Aromia'}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <AIArtDetailModal
        item={modalItem}
        onClose={() => setModalItem(null)}
        onEdit={onEditItem}
      />
    </section>
  );
}
