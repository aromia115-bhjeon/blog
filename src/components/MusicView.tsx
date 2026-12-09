import { useEffect, useMemo, useRef, useState } from 'react';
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

function isAudioMediaUrl(url?: string | null): boolean {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:audio/')) return true;
  return /\.(mp3|wav|m4a|ogg|aac|flac|webm)(\?|$)/i.test(trimmed);
}

function getDirectAudioCandidate(item: ContentItem): string {
  const explicitAudio = (item.audioUrl ?? '').trim();
  if (explicitAudio) return explicitAudio;
  const media = (item.mediaUrl ?? '').trim();
  if (isAudioMediaUrl(media)) return media;
  return '';
}

export function MusicView({ items, onAddNew, onEditItem }: MusicViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeAudioSrc, setActiveAudioSrc] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const detailPanelRef = useRef<HTMLElement | null>(null);

  const sorted = useMemo(() => sortContentNewestFirst(items), [items]);
  const filtered = useMemo(
    () => filterContentItems(sorted, searchQuery),
    [sorted, searchQuery],
  );

  const selectedTrack = selectedTrackId
    ? filtered.find((item) => item.id === selectedTrackId) ?? null
    : null;

  const stopAudioPlayback = () => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setActiveAudioSrc(null);
    setAudioError(null);
  };

  useEffect(() => {
    if (selectedTrackId && !selectedTrack) {
      stopAudioPlayback();
      setSelectedTrackId(null);
    }
  }, [selectedTrackId, selectedTrack]);

  const handleSelectTrack = (item: ContentItem) => {
    stopAudioPlayback();
    if (selectedTrackId === item.id) {
      setSelectedTrackId(null);
      return;
    }
    setSelectedTrackId(item.id);
    window.requestAnimationFrame(() => {
      detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const handleCloseDetail = () => {
    stopAudioPlayback();
    setSelectedTrackId(null);
  };

  const handleTogglePlay = async (item: ContentItem) => {
    setAudioError(null);

    if (selectedTrackId === item.id && activeAudioSrc && audioRef.current) {
      if (audioRef.current.paused) {
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch {
          setAudioError('브라우저에서 오디오 재생을 시작하지 못했습니다. 재생 바를 눌러 확인해 주세요.');
        }
      } else {
        audioRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }

    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }

    const rawAudio = getDirectAudioCandidate(item);
    const isDirectPlayable =
      rawAudio.startsWith('http://') ||
      rawAudio.startsWith('https://') ||
      rawAudio.startsWith('data:');

    if (isDirectPlayable) {
      setActiveAudioSrc(rawAudio);
      setIsPlaying(true);
      return;
    }

    if (item.hasUploadedAudio || rawAudio) {
      const record = await getAudioRecord(rawAudio.replace(/^idb:/i, '') || item.id);
      if (record?.dataUrl) {
        setActiveAudioSrc(record.dataUrl);
        setIsPlaying(true);
        return;
      }

      setActiveAudioSrc(null);
      setIsPlaying(false);
      setAudioError(
        '로컬 원본 파일이 필요한 항목입니다. \'수정\'에서 파일을 다시 선택하거나 원본 파일이 있는 PC에서 동기화하세요.',
      );
      return;
    }

    setAudioError('첨부된 음원 파일이 없습니다.');
  };

  const selectedCoverSrc = selectedTrack
    ? resolveAssetUrl(selectedTrack.imageUrl || selectedTrack.mediaUrl)
    : undefined;
  const selectedHasAudio = selectedTrack
    ? Boolean(getDirectAudioCandidate(selectedTrack) || selectedTrack.hasUploadedAudio)
    : false;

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

        {selectedTrack && (
          <article
            ref={detailPanelRef}
            className="music-detail-panel"
            aria-label={`${selectedTrack.title} 상세 정보`}
          >
            <div className="item-meta-bar">
              <div className="item-meta-left">
                <span className="item-step-label">No: {selectedTrack.step}</span>
                {isRecentItem(selectedTrack.createdAt) && (
                  <span className="workflow-new-badge">최신</span>
                )}
                {isPlaying && <span className="post-category">재생 중</span>}
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {selectedTrack.artist || 'Aromia · Suno AI'}
                  {selectedTrack.duration ? ` · ${selectedTrack.duration}` : ''}
                </span>
              </div>

              <div className="music-track-actions">
                {onEditItem && (
                  <button
                    type="button"
                    className="card-edit-btn"
                    onClick={() => onEditItem(selectedTrack)}
                  >
                    수정
                  </button>
                )}
                <button
                  type="button"
                  className="card-edit-btn"
                  onClick={handleCloseDetail}
                  aria-label="상세 패널 닫기"
                >
                  닫기 ✕
                </button>
              </div>
            </div>

            <div className="music-detail-body">
              <div className="music-detail-cover">
                {selectedCoverSrc ? (
                  <img src={selectedCoverSrc} alt={selectedTrack.title} />
                ) : (
                  <span>1:1 ALBUM</span>
                )}
              </div>

              <div className="music-detail-content">
                <h2 style={{ margin: 0, fontSize: '1.3rem' }}>{selectedTrack.title}</h2>
                {selectedTrack.subtitle && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.96rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {selectedTrack.subtitle}
                  </p>
                )}

                {selectedTrack.description && (
                  <MarkdownContent text={selectedTrack.description} />
                )}

                {selectedTrack.styleText ? (
                  <p
                    className="preline-text"
                    style={{
                      margin: '4px 0 0',
                      fontSize: '0.86rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {selectedTrack.styleText}
                  </p>
                ) : (
                  selectedTrack.tags.length > 0 && (
                    <div className="track-tags" aria-label="음악 스타일">
                      {selectedTrack.tags.map((styleTag) => (
                        <span key={styleTag} className="track-tag">
                          #{styleTag}
                        </span>
                      ))}
                    </div>
                  )
                )}

                {selectedTrack.audioFileName && (
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-primary)' }}>
                    첨부 오디오: {selectedTrack.audioFileName}
                  </span>
                )}

                {audioError && (
                  <p className="form-error" role="alert" style={{ margin: '4px 0 0' }}>
                    {audioError}
                  </p>
                )}

                {activeAudioSrc && (
                  <audio
                    ref={audioRef}
                    key={`${selectedTrack.id}-${activeAudioSrc}`}
                    src={activeAudioSrc}
                    controls
                    autoPlay
                    style={{ width: '100%', marginTop: 6 }}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => {
                      setIsPlaying(false);
                      setActiveAudioSrc(null);
                    }}
                    onError={() => {
                      setIsPlaying(false);
                      setActiveAudioSrc(null);
                      setAudioError(
                        '로컬 원본 파일이 필요한 항목입니다. \'수정\'에서 파일을 다시 선택하거나 원본 파일이 있는 PC에서 동기화하세요.',
                      );
                    }}
                  />
                )}

                <div className="music-track-actions" style={{ marginTop: 6 }}>
                  <button
                    type="button"
                    className={isPlaying ? 'btn-primary' : 'btn-secondary'}
                    disabled={!selectedHasAudio}
                    aria-disabled={!selectedHasAudio}
                    style={!selectedHasAudio ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}
                    onClick={() => void handleTogglePlay(selectedTrack)}
                  >
                    {isPlaying ? '⏸ 일시정지' : '▶ 트랙 재생'}
                  </button>
                  {!selectedHasAudio && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      첨부된 음원 파일이 없습니다
                    </span>
                  )}
                  {selectedTrack.externalUrl && (
                    <a
                      href={selectedTrack.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      Suno AI ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        )}

        {filtered.length === 0 ? (
          <EmptyFilterState onReset={() => setSearchQuery('')} />
        ) : (
          <div className="music-minimal-grid" role="list" aria-label="Music 트랙 목록">
            {filtered.map((item) => {
              const isSelected = selectedTrackId === item.id;
              const albumSrc = resolveAssetUrl(item.imageUrl || item.mediaUrl);

              return (
                <article
                  key={item.id}
                  role="listitem"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  className={`music-minimal-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => handleSelectTrack(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectTrack(item);
                    }
                  }}
                >
                  <div className="music-minimal-thumb">
                    {albumSrc ? (
                      <img src={albumSrc} alt={item.title} loading="lazy" />
                    ) : (
                      <span>1:1 ALBUM</span>
                    )}
                  </div>

                  <div className="music-minimal-info">
                    {isSelected && (
                      <span
                        className="post-category"
                        style={{ alignSelf: 'flex-start', marginBottom: 2 }}
                      >
                        선택됨
                      </span>
                    )}
                    <h2 className="music-minimal-title">{item.title}</h2>
                    {item.subtitle && (
                      <p className="music-minimal-subtitle">{item.subtitle}</p>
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
