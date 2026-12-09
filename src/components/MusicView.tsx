import { useMemo, useState } from 'react';
import { MUSIC_HIGHLIGHTS } from '../data/blogData';
import type { ContentItem } from '../types/blog';
import { getAudioRecord } from '../utils/audioStorage';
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

interface MusicViewProps {
  items: ContentItem[];
  onAddNew?: () => void;
  onEditItem?: (item: ContentItem) => void;
}

export function MusicView({ items, onAddNew, onEditItem }: MusicViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [activeAudioSrc, setActiveAudioSrc] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const sorted = useMemo(() => sortContentNewestFirst(items), [items]);
  const filtered = useMemo(
    () => filterContentItems(sorted, searchQuery),
    [sorted, searchQuery],
  );

  const handleTogglePlay = async (item: ContentItem) => {
    setAudioError(null);
    if (playingId === item.id) {
      setPlayingId(null);
      setActiveAudioSrc(null);
      return;
    }

    if (item.hasUploadedAudio || item.audioUrl) {
      const rawAudio = (item.audioUrl ?? '').trim();
      const isDirectPlayable =
        rawAudio.startsWith('http://') ||
        rawAudio.startsWith('https://') ||
        rawAudio.startsWith('data:');

      if (isDirectPlayable) {
        setActiveAudioSrc(rawAudio);
        setPlayingId(item.id);
        return;
      }

      const record = await getAudioRecord(rawAudio.replace(/^idb:/i, '') || item.id);
      if (record?.dataUrl) {
        setActiveAudioSrc(record.dataUrl);
        setPlayingId(item.id);
        return;
      }

      setAudioError(
        '로컬 원본 파일이 필요한 항목입니다. \'수정\'에서 파일을 다시 선택하거나 원본 파일이 있는 PC에서 동기화하세요.',
      );
      return;
    }

    setActiveAudioSrc(null);
    setPlayingId(item.id);
    if (item.externalUrl) {
      window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section id="music" className="menu-container-section">
      <div className="container">
        <ContainerHeader
          menu="Music"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddNew={onAddNew}
        >
          <HighlightGrid items={MUSIC_HIGHLIGHTS} ariaLabel="Music 큐레이션 및 사운드 디렉팅 기준" />
        </ContainerHeader>

        {audioError && (
          <p className="form-error" role="alert" style={{ marginBottom: 16 }}>
            {audioError}
          </p>
        )}

        {filtered.length === 0 ? (
          <EmptyFilterState onReset={() => setSearchQuery('')} />
        ) : (
          <div className="music-track-list">
            {filtered.map((item) => {
              const isPlaying = playingId === item.id;
              const albumSrc = resolveAssetUrl(item.imageUrl || item.mediaUrl);
              const hasLocalAudio = Boolean(item.hasUploadedAudio || item.audioUrl);
              return (
                <article key={item.id} className="music-track-card">
                  <div className="music-album-art">
                    {albumSrc ? (
                      <img
                        src={albumSrc}
                        alt={item.title}
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    ) : (
                      <span>1:1 ALBUM</span>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div className="item-meta-left">
                      <span className="item-step-label">No: {item.step}</span>
                      {isRecentItem(item.createdAt) && (
                        <span className="workflow-new-badge">최신</span>
                      )}
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {item.artist || 'Aromia · Suno AI'}
                        {item.duration ? ` · ${item.duration}` : ''}
                      </span>
                    </div>
                    <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{item.title}</h2>
                    {item.subtitle && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {item.subtitle}
                      </p>
                    )}
                    {item.description && <MarkdownContent text={item.description} />}
                    {item.styleText ? (
                      <p
                        className="preline-text"
                        style={{
                          margin: '2px 0 0',
                          fontSize: '0.84rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {item.styleText}
                      </p>
                    ) : (
                      item.tags.length > 0 && (
                        <div className="track-tags" aria-label="음악 스타일">
                          {item.tags.map((styleTag) => (
                            <span key={styleTag} className="track-tag">
                              #{styleTag}
                            </span>
                          ))}
                        </div>
                      )
                    )}
                    {item.audioFileName && (
                      <span style={{ fontSize: '0.78rem', color: 'var(--accent-primary)' }}>
                        첨부 오디오: {item.audioFileName}
                      </span>
                    )}
                    {isPlaying && hasLocalAudio && activeAudioSrc && (
                      <audio
                        key={`${item.id}-${activeAudioSrc}`}
                        src={activeAudioSrc}
                        controls
                        autoPlay
                        style={{ width: '100%', marginTop: 6 }}
                        onEnded={() => {
                          setPlayingId(null);
                          setActiveAudioSrc(null);
                        }}
                        onError={() => {
                          setPlayingId(null);
                          setActiveAudioSrc(null);
                          setAudioError(
                            '로컬 원본 파일이 필요한 항목입니다. \'수정\'에서 파일을 다시 선택하거나 원본 파일이 있는 PC에서 동기화하세요.',
                          );
                        }}
                      />
                    )}
                  </div>

                  <div className="music-track-actions">
                    <button
                      type="button"
                      className={isPlaying ? 'btn-primary' : 'btn-secondary'}
                      onClick={() => void handleTogglePlay(item)}
                    >
                      {isPlaying ? '⏸ 일시정지' : '▶ 트랙 재생'}
                    </button>
                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary"
                      >
                        Suno AI ↗
                      </a>
                    )}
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
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
