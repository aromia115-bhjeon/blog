import { useEffect, useMemo, useState } from 'react';
import { CINEMA_HIGHLIGHTS } from '../data/blogData';
import type { ContentItem } from '../types/blog';
import {
  filterContentItems,
  isRecentItem,
  resolveAssetUrl,
  sortContentNewestFirst,
} from '../utils/contentHelpers';
import {
  getYouTubeThumbnailUrl,
  isDirectVideoUrl,
  toYouTubeEmbedUrl,
} from '../utils/videoThumbnail';
import { ContainerHeader } from './ContainerHeader';
import { EmptyFilterState } from './EmptyFilterState';
import { HighlightGrid } from './HighlightGrid';
import { MarkdownContent } from './MarkdownContent';
import './ContentContainers.css';

interface CinemaViewProps {
  items: ContentItem[];
  onAddNew?: () => void;
  onEditItem?: (item: ContentItem) => void;
}

function CinemaCardPreview({
  imageUrl,
  videoUrl,
  title,
}: {
  imageUrl?: string;
  videoUrl?: string;
  title: string;
}) {
  const customImage = resolveAssetUrl(imageUrl);
  const ytThumb = getYouTubeThumbnailUrl(videoUrl);
  const directVideo = isDirectVideoUrl(videoUrl);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [customImage, videoUrl]);

  if (customImage && !failed) {
    return (
      <img
        src={customImage}
        alt={`${title} 썸네일`}
        className="cinema-thumb-img"
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }

  if (ytThumb && !failed) {
    return (
      <img
        src={ytThumb}
        alt={`${title} 영상 썸네일`}
        className="cinema-thumb-img"
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }

  if (directVideo && videoUrl && !failed) {
    return (
      <video
        src={`${videoUrl}#t=0.5`}
        className="cinema-thumb-img"
        muted
        playsInline
        preload="metadata"
        aria-label={`${title} 영상 미리보기`}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className="cinema-thumb-placeholder">
      <span>16:9 Cinema</span>
      <small>
        {failed
          ? "로컬 원본 파일이 필요한 항목입니다. '수정'에서 파일을 다시 선택하거나 원본 파일이 있는 PC에서 동기화하세요."
          : title}
      </small>
    </div>
  );
}

export function CinemaView({ items, onAddNew, onEditItem }: CinemaViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const sorted = useMemo(() => sortContentNewestFirst(items), [items]);
  const filtered = useMemo(
    () => filterContentItems(sorted, searchQuery),
    [sorted, searchQuery],
  );

  const activeItem = selectedId ? filtered.find((i) => i.id === selectedId) ?? null : null;
  const embedUrl = toYouTubeEmbedUrl(activeItem?.externalUrl);
  const isDirectActiveVideo = isDirectVideoUrl(activeItem?.externalUrl);

  const handleSelectItem = (id: string) => {
    setSelectedId(id);
  };

  return (
    <section id="cinema" className="menu-container-section">
      <div className="container">
        <ContainerHeader
          menu="Cinema"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddNew={onAddNew}
        >
          <HighlightGrid items={CINEMA_HIGHLIGHTS} ariaLabel="Cinema 제작 과정 안내" />
        </ContainerHeader>

        {activeItem && (
          <div className="cinema-theater" aria-label="선택한 영상 큰 화면 뷰어">
            <div className="cinema-stage">
              {embedUrl ? (
                <iframe
                  key={embedUrl}
                  src={embedUrl}
                  title={activeItem.title}
                  className="cinema-iframe"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : isDirectActiveVideo && activeItem.externalUrl ? (
                <video
                  key={activeItem.externalUrl}
                  src={activeItem.externalUrl}
                  controls
                  playsInline
                  className="cinema-iframe"
                />
              ) : (
                <div className="cinema-stage-fallback">
                  <span className="item-step-label">16:9 Theater · No: {activeItem.step}</span>
                  <h2 style={{ margin: 0, fontSize: '1.35rem' }}>{activeItem.title}</h2>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8' }}>
                    임베드 가능한 영상 URL이 없어 기본 안내 화면을 표시합니다.
                  </p>
                  {activeItem.externalUrl && (
                    <a
                      href={activeItem.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                    >
                      원본 보기 ↗
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="cinema-notes">
              <div className="item-meta-bar">
                <div className="item-meta-left">
                  <span className="item-step-label">No: {activeItem.step}</span>
                  {isRecentItem(activeItem.createdAt) && (
                    <span className="workflow-new-badge">최신</span>
                  )}
                  <span className="cinema-channel-pill">{activeItem.artist || 'VaraStory'}</span>
                </div>
                <div className="news-card-actions">
                  {activeItem.externalUrl && (
                    <a
                      href={activeItem.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-reader-btn"
                    >
                      원본 보기 ↗
                    </a>
                  )}
                  {onEditItem && (
                    <button
                      type="button"
                      className="card-edit-btn"
                      onClick={() => onEditItem(activeItem)}
                    >
                      수정
                    </button>
                  )}
                  <button
                    type="button"
                    className="card-edit-btn"
                    onClick={() => setSelectedId(null)}
                    aria-label="영상 뷰어 닫기"
                  >
                    닫기 ✕
                  </button>
                </div>
              </div>

              <h2 style={{ margin: 0, fontSize: '1.3rem' }}>{activeItem.title}</h2>
              <MarkdownContent text={activeItem.description} />

              {activeItem.tags.length > 0 && (
                <div className="track-tags">
                  {activeItem.tags.map((tag) => (
                    <span key={tag} className="track-tag">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <EmptyFilterState onReset={() => setSearchQuery('')} />
        ) : (
          <div className="cinema-list" role="listbox" aria-label="Cinema 영상 목록">
            {filtered.map((item) => {
              const isSelected = activeItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={0}
                  className={`cinema-list-row ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => handleSelectItem(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectItem(item.id);
                    }
                  }}
                >
                  <div className="cinema-list-media">
                    <CinemaCardPreview
                      imageUrl={item.imageUrl || item.mediaUrl}
                      videoUrl={item.externalUrl}
                      title={item.title}
                    />
                    <span className="cinema-play-badge" aria-hidden="true">
                      ▶
                    </span>
                  </div>

                  <div className="cinema-list-main">
                    <div className="item-meta-bar">
                      <div className="item-meta-left">
                        <span className="item-step-label">No: {item.step}</span>
                        {isRecentItem(item.createdAt) && (
                          <span className="workflow-new-badge">최신</span>
                        )}
                        {isSelected && <span className="post-category">재생 중</span>}
                      </div>

                      <div className="cinema-list-actions">
                        <span className="cinema-watch-hint">
                          {isSelected ? '선택됨' : '영상 보기 →'}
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
                            수정
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="cinema-list-title">{item.title}</h3>
                    {item.subtitle && (
                      <p className="cinema-list-subtitle">{item.subtitle}</p>
                    )}
                    <p className="cinema-list-summary">{item.description}</p>

                    {item.tags.length > 0 && (
                      <div className="track-tags">
                        {item.tags.map((tag) => (
                          <span key={tag} className="track-tag">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
