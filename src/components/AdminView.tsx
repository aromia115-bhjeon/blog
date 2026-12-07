import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { CONTENT_CATEGORIES } from '../data/blogData';
import type { ContentCategory, ContentItem } from '../types/blog';
import { readFileAsDataUrl, saveAudioRecord } from '../utils/audioStorage';
import {
  isRecentItem,
  parseStepYearAndSeq,
  resolveAssetUrl,
  sortContentNewestFirst,
} from '../utils/contentHelpers';
import { compressImageFile } from '../utils/imageCompression';
import { ContainerHeader } from './ContainerHeader';
import { RichTextArea } from './RichTextArea';
import './ContentContainers.css';
import './Modal.css';

interface AdminViewProps {
  isAuthenticated: boolean;
  adminEmail?: string | null;
  items: ContentItem[];
  nextStepForCategory: (category: ContentCategory) => string;
  onOpenLogin: () => void;
  onCreateItem: (item: ContentItem) => Promise<void> | void;
  onEditItem: (item: ContentItem) => void;
  onDeleteItem: (id: string) => Promise<void> | void;
  onNavigateCategory: (category: ContentCategory) => void;
  isSupabaseConnected?: boolean;
  isMigrating?: boolean;
  onMigrateToSupabase?: () => void;
}

function safeTrim(val?: string | null): string {
  return (val ?? '').trim();
}

function parseTags(raw?: string | null): string[] {
  const trimmed = safeTrim(raw);
  if (!trimmed) return [];
  const tokens = trimmed.includes(',')
    ? trimmed.split(',')
    : trimmed.includes('#')
      ? trimmed.split(/(?=#)|[\s]+/)
      : [trimmed];
  return tokens
    .map((t) => safeTrim(t).replace(/^#+/, ''))
    .filter(Boolean);
}

export function AdminView({
  isAuthenticated,
  adminEmail,
  items,
  nextStepForCategory,
  onOpenLogin,
  onCreateItem,
  onEditItem,
  onDeleteItem,
  onNavigateCategory,
  isSupabaseConnected = false,
  isMigrating = false,
  onMigrateToSupabase,
}: AdminViewProps) {
  const [category, setCategory] = useState<ContentCategory>('Notes');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [uploadedImageData, setUploadedImageData] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedAudioData, setUploadedAudioData] = useState('');
  const [uploadedAudioName, setUploadedAudioName] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [promptText, setPromptText] = useState('');
  const [artist, setArtist] = useState('Aromia');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [successNotice, setSuccessNotice] = useState<{
    step: string;
    category: ContentCategory;
  } | null>(null);
  const [filterCategory, setFilterCategory] = useState<'ALL' | ContentCategory>('ALL');

  const assignedStep = nextStepForCategory(category);
  const isArtworks = category === 'Artworks';
  const isCinema = category === 'Cinema';
  const isMusic = category === 'Music';
  const isAppLab = category === 'App Lab';
  const previewSrc = uploadedImageData || resolveAssetUrl(mediaUrl);

  const managedItems = useMemo(() => {
    const base =
      filterCategory === 'ALL'
        ? items
        : items.filter((item) => item.category === filterCategory);
    return sortContentNewestFirst(base);
  }, [items, filterCategory]);

  if (!isAuthenticated) {
    return (
      <section id="admin-mode" className="menu-container-section">
        <div className="container">
          <ContainerHeader menu="Admin" />
          <div className="contact-card" style={{ maxWidth: 560 }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>운영자 인증이 필요합니다</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              이 블로그는 본인(운영자)이 로그인한 경우에만 카드를 입력·수정·삭제할 수 있습니다.
            </p>
            <div>
              <button type="button" className="btn-primary" onClick={onOpenLogin}>
                운영자 로그인
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const handleImageFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFormError('');
    setIsOptimizing(true);
    try {
      const compressedDataUrl = await compressImageFile(file, 1400, 0.82);
      setUploadedImageData(compressedDataUrl);
      setUploadedFileName(file.name);
      setMediaUrl('');
    } catch {
      setFormError('이미지 파일을 처리할 수 없습니다. 다른 이미지를 선택해 주세요.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleClearImage = () => {
    setUploadedImageData('');
    setUploadedFileName('');
    setMediaUrl('');
  };

  const handleAudioFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFormError('');
    setIsOptimizing(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setUploadedAudioData(dataUrl);
      setUploadedAudioName(file.name);
    } catch {
      setFormError('음악 파일을 읽을 수 없습니다. 다른 오디오 파일을 선택해 주세요.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleClearAudio = () => {
    setUploadedAudioData('');
    setUploadedAudioName('');
  };

  const resetForm = () => {
    setTitle('');
    setSubtitle('');
    setDescription('');
    setTagsRaw('');
    setUploadedImageData('');
    setUploadedFileName('');
    setMediaUrl('');
    setUploadedAudioData('');
    setUploadedAudioName('');
    setExternalUrl('');
    setPromptText('');
    setArtist('Aromia');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    setSuccessNotice(null);

    const cleanTitle = safeTrim(title);
    const cleanDesc = safeTrim(description);
    if (!cleanTitle) {
      setFormError('제목을 입력해 주세요.');
      return;
    }
    if (!cleanDesc && !isMusic) {
      setFormError('내용 또는 설명을 입력해 주세요.');
      return;
    }
    if (safeTrim(mediaUrl).startsWith('blob:')) {
      setFormError('임시 blob: URL은 저장할 수 없습니다. 파일 선택이나 https:// 주소를 입력해 주세요.');
      return;
    }

    const itemId = `item-${Date.now()}`;
    const parsedYear = parseStepYearAndSeq(assignedStep, new Date().getFullYear()).year;
    const resolvedImage = isCinema
      ? undefined
      : (uploadedImageData || safeTrim(mediaUrl) || undefined);

    setIsSaving(true);
    try {
      let hasUploadedAudio = false;
      let savedAudioFileName: string | undefined;
      if (uploadedAudioData) {
        try {
          await saveAudioRecord(itemId, uploadedAudioName || 'uploaded-audio', uploadedAudioData);
          hasUploadedAudio = true;
          savedAudioFileName = uploadedAudioName || 'uploaded-audio';
        } catch {
          setFormError('음악 파일을 브라우저 저장소에 저장하지 못했습니다.');
          return;
        }
      }

      const rawMusicStyle = isMusic ? tagsRaw.replace(/\r\n/g, '\n') : '';
      const newItem: ContentItem = {
        id: itemId,
        step: assignedStep,
        year: parsedYear,
        createdAt: new Date().toISOString(),
        category,
        title: cleanTitle,
        subtitle: safeTrim(subtitle) || undefined,
        description: isMusic ? description.replace(/\r\n/g, '\n') : cleanDesc,
        tags: isArtworks ? [] : parseTags(tagsRaw),
        styleText: isMusic ? rawMusicStyle : undefined,
        mediaUrl: resolvedImage,
        imageUrl: resolvedImage,
        externalUrl: safeTrim(externalUrl) || undefined,
        prompt: isArtworks ? safeTrim(promptText) || undefined : undefined,
        promptEn: isArtworks ? safeTrim(promptText) || undefined : undefined,
        artist: safeTrim(artist) || 'Aromia',
        audioFileName: isMusic ? savedAudioFileName : undefined,
        hasUploadedAudio: isMusic ? hasUploadedAudio : undefined,
        demoType: isAppLab ? 'iframe' : undefined,
      };

      await onCreateItem(newItem);
      setSuccessNotice({ step: assignedStep, category });
      resetForm();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section id="admin-mode" className="menu-container-section">
      <div className="container">
        <ContainerHeader menu="Admin">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              운영자 계정: <strong>{adminEmail || '로컬 운영자 모드'}</strong> · 카드 추가 및
              수정·삭제 권한 활성화됨
            </span>
            {isSupabaseConnected && onMigrateToSupabase && (
              <button
                type="button"
                className="btn-secondary"
                onClick={onMigrateToSupabase}
                disabled={isMigrating}
              >
                {isMigrating ? '동기화 중...' : '로컬 → Supabase 일괄 동기화'}
              </button>
            )}
          </div>
        </ContainerHeader>

        <div className="contact-grid" style={{ alignItems: 'start' }}>
          <article className="contact-card">
            <div className="item-meta-bar">
              <div className="item-meta-left">
                <span className="section-eyebrow" style={{ margin: 0 }}>
                  Create Card
                </span>
                <span className="item-step-label">No: {assignedStep}</span>
              </div>
            </div>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>새 카드 추가 페이지</h2>

            {successNotice && (
              <div
                role="status"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--status-bg)',
                  color: 'var(--status-text)',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                }}
              >
                <span>
                  {successNotice.step} 카드가 등록되었습니다.
                </span>
                <button
                  type="button"
                  className="card-edit-btn"
                  onClick={() => onNavigateCategory(successNotice.category)}
                >
                  {successNotice.category}에서 보기 →
                </button>
              </div>
            )}

            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="admin-category" className="form-label">
                  카테고리 (메뉴)
                </label>
                <select
                  id="admin-category"
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ContentCategory)}
                >
                  {CONTENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="admin-title" className="form-label">
                  제목
                </label>
                <input
                  id="admin-title"
                  type="text"
                  className="form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="카드 제목을 입력하세요"
                />
              </div>

              <div className="form-field">
                <label htmlFor="admin-subtitle" className="form-label">
                  부제 / 한 줄 요약 (선택)
                </label>
                <input
                  id="admin-subtitle"
                  type="text"
                  className="form-input"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                />
              </div>

              {isArtworks && (
                <>
                  <div className="form-field">
                    <label htmlFor="admin-art-file" className="form-label">
                      AI 이미지 등록 (PC 파일 선택 또는 외부 URL 입력)
                    </label>
                    <input
                      id="admin-art-file"
                      type="file"
                      accept="image/*"
                      className="form-input"
                      onChange={handleImageFileChange}
                    />
                    {isOptimizing && (
                      <p className="modal-subtitle" style={{ margin: 0 }}>
                        이미지 최적화 중...
                      </p>
                    )}
                    {uploadedFileName && !isOptimizing && (
                      <p className="modal-subtitle" style={{ margin: 0 }}>
                        선택된 파일: <strong>{uploadedFileName}</strong>
                      </p>
                    )}
                    <input
                      id="admin-art-url"
                      type="url"
                      className="form-input"
                      value={mediaUrl}
                      onChange={(e) => {
                        setMediaUrl(e.target.value);
                        if (uploadedImageData) {
                          setUploadedImageData('');
                          setUploadedFileName('');
                        }
                      }}
                      placeholder="또는 외부 이미지 URL 입력 (https://...)"
                    />
                    {previewSrc && (
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                        <div className="art-upload-preview">
                          <img src={previewSrc} alt="업로드 이미지 미리보기" />
                        </div>
                        <button type="button" className="btn-secondary" onClick={handleClearImage}>
                          이미지 제거
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="admin-prompt" className="form-label">
                      프롬프트
                    </label>
                    <textarea
                      id="admin-prompt"
                      className="form-textarea"
                      value={promptText}
                      onChange={(e) => setPromptText(e.target.value)}
                      placeholder="한글 또는 영문 프롬프트를 입력하세요"
                    />
                  </div>
                </>
              )}

              <div className="form-field">
                <label htmlFor="admin-desc" className="form-label">
                  {isArtworks
                    ? '작품 노트 (사용 도구·태그 포함 자유 작성, 줄바꿈 보존)'
                    : isMusic
                      ? '가사(선택)'
                      : '본문 / 설명 (줄바꿈 보존)'}
                </label>
                <RichTextArea
                  id="admin-desc"
                  rows={isMusic ? 5 : 6}
                  className={`form-textarea ${isMusic ? 'form-textarea-music' : 'form-textarea-lg'}`}
                  value={description}
                  onChange={setDescription}
                />
              </div>

              {!isArtworks && (
                <div className="form-field">
                  <label htmlFor="admin-tags" className="form-label">
                    {isMusic ? '스타일' : '태그 (쉼표 또는 #태그로 구분)'}
                  </label>
                  {isMusic ? (
                    <textarea
                      id="admin-tags"
                      rows={5}
                      className="form-textarea form-textarea-music"
                      value={tagsRaw}
                      onChange={(e) => setTagsRaw(e.target.value)}
                      placeholder="스타일 설명, 장르, 악기 구성 등을 자유롭게 입력하세요"
                    />
                  ) : (
                    <input
                      id="admin-tags"
                      type="text"
                      className="form-input"
                      value={tagsRaw}
                      onChange={(e) => setTagsRaw(e.target.value)}
                      placeholder="예: #프롬프트 #AI영상"
                    />
                  )}
                </div>
              )}

              {(isArtworks || isMusic) && (
                <div className="form-field">
                  <label htmlFor="admin-artist" className="form-label">
                    서명 / 아티스트 (선택)
                  </label>
                  <input
                    id="admin-artist"
                    type="text"
                    className="form-input"
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    placeholder="예: Aromia"
                  />
                </div>
              )}

              {!isArtworks && !isCinema && (
                <div className="form-field">
                  <label htmlFor="admin-media-url" className="form-label">
                    이미지 / 썸네일 URL (선택)
                  </label>
                  <input
                    id="admin-media-url"
                    type="url"
                    className="form-input"
                    value={mediaUrl}
                    onChange={(e) => {
                      setMediaUrl(e.target.value);
                      if (uploadedImageData) {
                        setUploadedImageData('');
                        setUploadedFileName('');
                      }
                    }}
                    placeholder="https://..."
                  />
                  {isAppLab && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                      <input
                        id="admin-applab-file"
                        type="file"
                        accept="image/*"
                        className="form-input"
                        onChange={handleImageFileChange}
                      />
                      {uploadedFileName && !isOptimizing && (
                        <p className="modal-subtitle" style={{ margin: 0 }}>
                          선택된 파일: <strong>{uploadedFileName}</strong>
                        </p>
                      )}
                      {previewSrc && (
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                          <div className="art-upload-preview">
                            <img src={previewSrc} alt="App Lab 썸네일 미리보기" />
                          </div>
                          <button type="button" className="btn-secondary" onClick={handleClearImage}>
                            이미지 제거
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {isMusic && (
                <div className="form-field">
                  <label htmlFor="admin-music-file" className="form-label">
                    파일 업로드 (음악 파일 선택, 선택)
                  </label>
                  <input
                    id="admin-music-file"
                    type="file"
                    accept="audio/*,.mp3,.wav,.ogg,.m4a"
                    className="form-input"
                    onChange={handleAudioFileChange}
                  />
                  {uploadedAudioName && !isOptimizing && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <p className="modal-subtitle" style={{ margin: 0 }}>
                        선택된 파일: <strong>{uploadedAudioName}</strong>
                      </p>
                      <button type="button" className="btn-secondary" onClick={handleClearAudio}>
                        파일 제거
                      </button>
                    </div>
                  )}
                </div>
              )}

              {!isArtworks && (
                <div className="form-field">
                  <label htmlFor="admin-ext" className="form-label">
                    {isCinema
                      ? '영상 링크 (YouTube URL 또는 mp4/webm 직접 URL)'
                      : '외부 링크 (YouTube / GitHub / Suno 등, 선택)'}
                  </label>
                  <input
                    id="admin-ext"
                    type="url"
                    className="form-input"
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder={
                      isCinema ? 'https://www.youtube.com/watch?v=...' : 'https://...'
                    }
                  />
                </div>
              )}

              {formError && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  입력 초기화
                </button>
                <button type="submit" className="btn-primary" disabled={isOptimizing || isSaving}>
                  {isSaving ? '등록 중...' : '카드 등록하기'}
                </button>
              </div>
            </form>
          </article>

          <article className="contact-card">
            <span className="section-eyebrow">Manage Cards</span>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
              등록된 카드 관리 ({managedItems.length}건)
            </h2>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {(['ALL', ...CONTENT_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={filterCategory === cat ? 'btn-primary' : 'btn-secondary'}
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={() => setFilterCategory(cat)}
                >
                  {cat === 'ALL' ? '전체' : cat}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 720, overflowY: 'auto' }}>
              {managedItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="item-meta-left" style={{ marginBottom: 4 }}>
                      <span className="item-step-label">No: {item.step}</span>
                      {isRecentItem(item.createdAt) && (
                        <span className="workflow-new-badge">최신</span>
                      )}
                      <span className="post-category">{item.category}</span>
                    </div>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: '0.94rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.title}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="card-edit-btn"
                      onClick={() => onEditItem(item)}
                    >
                      수정
                    </button>
                    <button
                      type="button"
                      className="btn-danger"
                      style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                      onClick={() => {
                        if (window.confirm(`"${item.title}" 카드를 삭제할까요?`)) {
                          void onDeleteItem(item.id);
                        }
                      }}
                    >
                      삭제
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
