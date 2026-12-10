import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function cleanupAudioElement(audio: HTMLAudioElement | null): void {
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
  audio.removeAttribute('src');
  audio.load();
}

export function MusicView({ items, onAddNew, onEditItem }: MusicViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeAudioSrc, setActiveAudioSrc] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const detailPanelRef = useRef<HTMLElement | null>(null);
  const selectionSeqRef = useRef(0);

  const sorted = useMemo(() => sortContentNewestFirst(items), [items]);
  const filtered = useMemo(
    () => filterContentItems(sorted, searchQuery),
    [sorted, searchQuery],
  );

  const selectedTrack = selectedTrackId
    ? filtered.find((item) => item.id === selectedTrackId) ?? null
    : null;

  const stopAudioPlayback = useCallback(() => {
    selectionSeqRef.current += 1;
    cleanupAudioElement(audioRef.current);
    setIsPlaying(false);
    setActiveAudioSrc(null);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(null);
  }, []);

  const closeDetail = useCallback(() => {
    stopAudioPlayback();
    setSelectedTrackId(null);
  }, [stopAudioPlayback]);

  // Cleanup audio on component unmount (menu navigation away from Music)
  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      cleanupAudioElement(audioEl);
    };
  }, []);

  // Close & cleanup if selected track disappears (deleted or filtered out)
  useEffect(() => {
    if (selectedTrackId && !selectedTrack) {
      closeDetail();
    }
  }, [selectedTrackId, selectedTrack, closeDetail]);

  // Close & stop on ESC key, browser back/forward (popstate), or outside click
  useEffect(() => {
    if (!selectedTrackId) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeDetail();
      }
    };

    const handlePopState = () => {
      closeDetail();
    };

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('.music-detail-panel, .music-minimal-card, .modal-backdrop')) {
        return;
      }
      closeDetail();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);
    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [selectedTrackId, closeDetail]);

  // Sync volume & mute state to HTMLAudioElement
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted, activeAudioSrc]);

  const startAutoPlayForSrc = useCallback(async (src: string, seq: number) => {
    setActiveAudioSrc(src);
    setCurrentTime(0);
    setDuration(0);

    // Wait a microtask/frame so <audio src={src}> is mounted/updated
    await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
    if (selectionSeqRef.current !== seq) return;

    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;

    try {
      await audio.play();
      if (selectionSeqRef.current === seq) {
        setIsPlaying(true);
      }
    } catch {
      // Browser autoplay policy (NotAllowedError) or network delay: keep paused cleanly
      if (selectionSeqRef.current === seq) {
        setIsPlaying(false);
      }
    }
  }, [volume, isMuted]);

  const handleSelectTrack = async (item: ContentItem) => {
    if (selectedTrackId === item.id) {
      closeDetail();
      return;
    }

    stopAudioPlayback();
    const seq = selectionSeqRef.current;
    setSelectedTrackId(item.id);

    window.requestAnimationFrame(() => {
      detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    const rawAudio = getDirectAudioCandidate(item);
    const isDirectPlayable =
      rawAudio.startsWith('http://') ||
      rawAudio.startsWith('https://') ||
      rawAudio.startsWith('data:');

    if (isDirectPlayable) {
      await startAutoPlayForSrc(rawAudio, seq);
      return;
    }

    if (item.hasUploadedAudio || rawAudio) {
      const record = await getAudioRecord(rawAudio.replace(/^idb:/i, '') || item.id);
      if (selectionSeqRef.current !== seq) return;
      if (record?.dataUrl) {
        await startAutoPlayForSrc(record.dataUrl, seq);
        return;
      }
      setAudioError(
        '로컬 원본 파일이 필요한 항목입니다. \'수정\'에서 파일을 다시 선택하거나 원본 파일이 있는 PC에서 동기화하세요.',
      );
    }
  };

  const handleTogglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || !activeAudioSrc) return;
    setAudioError(null);

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        setAudioError('오디오를 재생할 수 없습니다. 브라우저 설정 또는 음원 주소를 확인해 주세요.');
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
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

        {/* Single persistent audio element for clean lifecycle & autoplay */}
        <audio
          ref={audioRef}
          src={activeAudioSrc ?? undefined}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d)) setDuration(d);
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.currentTarget.currentTime);
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
          onError={() => {
            if (!activeAudioSrc) return;
            setIsPlaying(false);
            setAudioError(
              '로컬 원본 파일이 필요한 항목입니다. \'수정\'에서 파일을 다시 선택하거나 원본 파일이 있는 PC에서 동기화하세요.',
            );
          }}
        />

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
                  onClick={closeDetail}
                  aria-label="상세 패널 닫기"
                >
                  닫기 ✕
                </button>
              </div>
            </div>

            <div className="music-detail-body">
              <div className={`music-detail-cover ${isPlaying ? 'is-playing' : ''}`}>
                {selectedCoverSrc ? (
                  <img src={selectedCoverSrc} alt={selectedTrack.title} />
                ) : (
                  <span>1:1 ALBUM</span>
                )}
                {isPlaying && (
                  <div className="music-eq-indicator" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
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

                {!selectedHasAudio ? (
                  <p className="music-no-audio-notice" role="status">
                    등록된 오디오 파일이 없습니다
                  </p>
                ) : (
                  activeAudioSrc && (
                    <div className="music-player-box" aria-label="오디오 플레이어">
                      <div className="music-player-main">
                        <button
                          type="button"
                          className={isPlaying ? 'btn-primary' : 'btn-secondary'}
                          onClick={() => void handleTogglePlayPause()}
                          aria-label={isPlaying ? '일시정지' : '재생'}
                        >
                          {isPlaying ? '❚❚ 일시정지' : '▶ 재생'}
                        </button>

                        <input
                          type="range"
                          className="music-seek-slider"
                          min={0}
                          max={duration || 0}
                          step={0.1}
                          value={Math.min(currentTime, duration || 0)}
                          onChange={(e) => {
                            const nextTime = Number(e.target.value);
                            setCurrentTime(nextTime);
                            if (audioRef.current) {
                              audioRef.current.currentTime = nextTime;
                            }
                          }}
                          aria-label="재생 위치 조절"
                        />

                        <span className="music-time-display">
                          {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
                        </span>
                      </div>

                      <div className="music-volume-row">
                        <button
                          type="button"
                          className="card-edit-btn"
                          onClick={() => setIsMuted((prev) => !prev)}
                          aria-label={isMuted ? '음소거 해제' : '음소거'}
                        >
                          {isMuted || volume === 0 ? '🔇 음소거됨' : '🔊 볼륨'}
                        </button>
                        <input
                          type="range"
                          className="music-volume-slider"
                          min={0}
                          max={1}
                          step={0.05}
                          value={isMuted ? 0 : volume}
                          onChange={(e) => {
                            const nextVol = Number(e.target.value);
                            setVolume(nextVol);
                            if (nextVol > 0 && isMuted) {
                              setIsMuted(false);
                            }
                          }}
                          aria-label="음량 조절"
                        />
                      </div>
                    </div>
                  )
                )}

                {selectedTrack.externalUrl && (
                  <div className="music-track-actions" style={{ marginTop: 4 }}>
                    <a
                      href={selectedTrack.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      Suno AI ↗
                    </a>
                  </div>
                )}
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
                  onClick={() => void handleSelectTrack(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      void handleSelectTrack(item);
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
