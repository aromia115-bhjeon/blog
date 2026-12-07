import { useMemo, useState } from 'react';
import { NEWS_HIGHLIGHTS } from '../data/blogData';
import type { ContentItem } from '../types/blog';
import {
  filterContentItems,
  isRecentItem,
  resolveAssetUrl,
  sortContentNewestFirst,
} from '../utils/contentHelpers';
import { ContainerHeader } from './ContainerHeader';
import { ContentDetailModal } from './ContentDetailModal';
import { EmptyFilterState } from './EmptyFilterState';
import { HighlightGrid } from './HighlightGrid';
import { MarkdownContent } from './MarkdownContent';
import './ContentContainers.css';

interface NewsViewProps {
  items: ContentItem[];
  onAddNew?: () => void;
  onEditItem?: (item: ContentItem) => void;
}

function getItemImageUrl(item: ContentItem): string | undefined {
  const extra = item as unknown as { imageUrl?: string };
  return resolveAssetUrl(item.mediaUrl || extra.imageUrl);
}

export function NewsView({ items, onAddNew, onEditItem }: NewsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [readerItem, setReaderItem] = useState<ContentItem | null>(null);

  const sorted = useMemo(() => sortContentNewestFirst(items), [items]);
  const filtered = useMemo(
    () => filterContentItems(sorted, searchQuery),
    [sorted, searchQuery],
  );

  const featured = filtered[0] ?? null;
  const featuredImage = featured ? getItemImageUrl(featured) : undefined;
  const archiveList = filtered.slice(1);

  return (
    <section id="notes" className="menu-container-section">
      <div className="container">
        <ContainerHeader
          menu="Notes"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddNew={onAddNew}
        >
          <HighlightGrid items={NEWS_HIGHLIGHTS} ariaLabel="Notes 핵심 큐레이션 기준" />
        </ContainerHeader>

        {filtered.length === 0 && (
          <EmptyFilterState onReset={() => setSearchQuery('')} />
        )}

        {featured && (
          <article
            className={`news-featured-card ${featuredImage ? 'has-media' : ''}`}
            onClick={() => setReaderItem(featured)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setReaderItem(featured);
              }
            }}
          >
            <div>
              <div className="item-meta-bar">
                <div className="item-meta-left">
                  <span className="item-step-label">No: {featured.step}</span>
                  {isRecentItem(featured.createdAt) && (
                    <span className="workflow-new-badge">최신</span>
                  )}
                  <span className="post-category">Featured</span>
                </div>
                <div className="news-card-actions">
                  <button
                    type="button"
                    className="editorial-reader-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReaderItem(featured);
                    }}
                  >
                    Editorial Reader →
                  </button>
                  {onEditItem && (
                    <button
                      type="button"
                      className="card-edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditItem(featured);
                      }}
                    >
                      수정
                    </button>
                  )}
                </div>
              </div>
              <h2 className="news-featured-title">{featured.title}</h2>
              {featured.subtitle && <p className="news-featured-subtitle">{featured.subtitle}</p>}
              <MarkdownContent text={featured.description} className="md-preview" />
              {featured.tags.length > 0 && (
                <div className="track-tags" style={{ marginTop: 14 }}>
                  {featured.tags.map((tag) => (
                    <span key={tag} className="track-tag">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {featuredImage && (
              <div className="news-featured-visual">
                <img src={featuredImage} alt={featured.title} loading="lazy" />
              </div>
            )}
          </article>
        )}

        <div className="news-archive-list">
          {archiveList.map((item) => {
            const itemImage = getItemImageUrl(item);
            return (
              <article
                key={item.id}
                className="news-list-row"
                onClick={() => setReaderItem(item)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setReaderItem(item);
                  }
                }}
              >
                <div className="item-meta-bar">
                  <div className="item-meta-left">
                    <span className="item-step-label">No: {item.step}</span>
                    {isRecentItem(item.createdAt) && <span className="workflow-new-badge">최신</span>}
                  </div>
                  <div className="news-card-actions">
                    <button
                      type="button"
                      className="editorial-reader-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setReaderItem(item);
                      }}
                    >
                      Editorial Reader →
                    </button>
                    {onEditItem && (
                      <button
                        type="button"
                        className="card-edit-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditItem(item);
                        }}
                      >
                        수정
                      </button>
                    )}
                  </div>
                </div>
                <h3 className="news-row-title">{item.title}</h3>
                {item.subtitle && (
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    {item.subtitle}
                  </p>
                )}
                {itemImage && (
                  <div className="news-row-thumb">
                    <img src={itemImage} alt={item.title} loading="lazy" />
                  </div>
                )}
                <MarkdownContent text={item.description} className="md-preview" />
                {item.tags.length > 0 && (
                  <div className="track-tags">
                    {item.tags.map((tag) => (
                      <span key={tag} className="track-tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      <ContentDetailModal
        item={readerItem}
        onClose={() => setReaderItem(null)}
        onEdit={onEditItem}
      />
    </section>
  );
}
