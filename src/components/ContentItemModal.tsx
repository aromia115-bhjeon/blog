import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { CONTENT_CATEGORIES } from '../data/blogData';
import type { ContentCategory, ContentItem } from '../types/blog';
import { deleteAudioRecord, readFileAsDataUrl, saveAudioRecord } from '../utils/audioStorage';
import {
  LEGACY_CREATED_AT,
  mergePrompts,
  parseStepYearAndSeq,
  resolveAssetUrl,
} from '../utils/contentHelpers';
import { compressImageFile } from '../utils/imageCompression';
import { RichTextArea } from './RichTextArea';
import './Modal.css';

export type ContentEditorTarget =
  | { mode: 'add'; category: ContentCategory }
  | { mode: 'edit'; item: ContentItem };

interface ContentItemModalProps {
  target: ContentEditorTarget | null;
  nextStepForCategory: (category: ContentCategory) => string;
  onClose: () => void;
  onSave: (item: ContentItem, isNew: boolean) => void;
  onDelete: (id: string) => void;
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

export function ContentItemModal({
  target,
  nextStepForCategory,
  onClose,
  onSave,
  onDelete,
}: ContentItemModalProps) {
  const [category, setCategory] = useState<ContentCategory>('Notes');
  const [step, setStep] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [uploadedImageData, setUploadedImageData] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedAudioData, setUploadedAudioData] = useState('');
  const [uploadedAudioName, setUploadedAudioName] = useState('');
  const [audioRemoved, setAudioRemoved] = useState(false);
  const [externalUrl, setExternalUrl] = useState('');
  const [promptText, setPromptText] = useState('');
  const [artist, setArtist] = useState('');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!target) return;
    setFormError('');
    if (target.mode === 'edit') {
      const item = target.item;
      const existingImg = item.imageUrl ?? item.mediaUrl ?? '';
      const isDataUrl = existingImg.startsWith('data:image/');

      setCategory(item.category);
      setStep(item.step ?? '');
      setTitle(item.title ?? '');
      setSubtitle(item.subtitle ?? '');
      setDescription(item.description ?? '');
      setTagsRaw(item.styleText ?? (item.tags ?? []).join(', '));
      setUploadedImageData(isDataUrl ? existingImg : '');
      setUploadedFileName(isDataUrl ? '업로드된 로컬 이미지' : '');
      setMediaUrl(isDataUrl ? '' : existingImg);
      setUploadedAudioData('');
      setUploadedAudioName(item.audioFileName ?? (item.hasUploadedAudio ? '업로드된 음악 파일' : ''));
      setAudioRemoved(false);
      setExternalUrl(item.externalUrl ?? '');
      setPromptText(mergePrompts(item.promptEn, item.promptKo, item.prompt));
      setArtist(item.artist ?? '');
    } else {
      setCategory(target.category);
      setStep(nextStepForCategory(target.category));
      setTitle('');
      setSubtitle('');
      setDescription('');
      setTagsRaw('');
      setUploadedImageData('');
      setUploadedFileName('');
      setMediaUrl('');
      setUploadedAudioData('');
      setUploadedAudioName('');
      setAudioRemoved(false);
      setExternalUrl('');
      setPromptText('');
      setArtist('Aromia');
    }
  }, [target, nextStepForCategory]);

  if (!target) return null;

  const isEdit = target.mode === 'edit';
  const isArtworks = category === 'Artworks';
  const isCinema = category === 'Cinema';
  const isMusic = category === 'Music';
  const isAppLab = category === 'App Lab';
  const previewSrc = uploadedImageData || resolveAssetUrl(mediaUrl);

  const handleCategoryChange = (nextCat: ContentCategory) => {
    setCategory(nextCat);
    if (!isEdit) {
      setStep(nextStepForCategory(nextCat));
    }
  };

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
      setAudioRemoved(false);
    } catch {
      setFormError('음악 파일을 읽을 수 없습니다. 다른 오디오 파일을 선택해 주세요.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleClearAudio = () => {
    setUploadedAudioData('');
    setUploadedAudioName('');
    setAudioRemoved(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');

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

    const itemId = isEdit ? target.item.id : `item-${Date.now()}`;
    const assignedStep = isEdit
      ? safeTrim(target.item.step) || nextStepForCategory(category)
      : safeTrim(step) || nextStepForCategory(category);
    const parsedYear = parseStepYearAndSeq(assignedStep, new Date().getFullYear()).year;
    const resolvedImage = isCinema
      ? (isEdit ? target.item.imageUrl ?? target.item.mediaUrl : undefined)
      : (uploadedImageData || safeTrim(mediaUrl) || undefined);
    const cleanPrompt = isMusic
      ? (isEdit ? target.item.promptEn ?? target.item.prompt : undefined)
      : (safeTrim(promptText) || undefined);

    let hasUploadedAudio = isEdit ? Boolean(target.item.hasUploadedAudio && !audioRemoved) : false;
    let savedAudioFileName = isEdit && !audioRemoved ? target.item.audioFileName : undefined;

    if (uploadedAudioData) {
      try {
        await saveAudioRecord(itemId, uploadedAudioName || 'uploaded-audio', uploadedAudioData);
        hasUploadedAudio = true;
        savedAudioFileName = uploadedAudioName || 'uploaded-audio';
      } catch {
        setFormError(
          '브라우저 오디오 저장 공간이 부족하여 음악 파일을 저장하지 못했습니다. 더 작은 파일을 선택하거나 외부 링크를 이용해 주세요.',
        );
        return;
      }
    } else if (audioRemoved && isEdit) {
      await deleteAudioRecord(itemId);
      hasUploadedAudio = false;
      savedAudioFileName = undefined;
    }

    onSave(
      {
        id: itemId,
        step: assignedStep,
        year: isEdit ? (target.item.year || parsedYear) : parsedYear,
        createdAt: isEdit
          ? (target.item.createdAt || LEGACY_CREATED_AT)
          : new Date().toISOString(),
        category,
        title: cleanTitle,
        subtitle: safeTrim(subtitle) || undefined,
        description: isMusic ? (description ?? '') : cleanDesc,
        tags: isArtworks ? [] : parseTags(tagsRaw),
        styleText: isMusic ? (tagsRaw ?? '') : undefined,
        mediaUrl: resolvedImage,
        imageUrl: resolvedImage,
        externalUrl: safeTrim(externalUrl) || undefined,
        aiTool: isArtworks ? undefined : (isEdit ? target.item.aiTool : undefined),
        prompt: cleanPrompt,
        promptEn: cleanPrompt,
        promptKo: undefined,
        directorNote: isEdit ? target.item.directorNote : undefined,
        artist: safeTrim(artist) || undefined,
        duration: isEdit ? target.item.duration : undefined,
        hasUploadedAudio,
        audioFileName: savedAudioFileName,
        audioUrl: audioRemoved ? undefined : (isEdit ? target.item.audioUrl : undefined),
        demoType: isEdit ? target.item.demoType : undefined,
      },
      !isEdit,
    );
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="content-editor-title">
      <div className="modal-panel" style={{ maxWidth: 580 }}>
        <div className="modal-header">
          <div>
            <h2 id="content-editor-title" className="modal-title">
              {category} 항목 {isEdit ? '수정' : '추가'}
            </h2>
            <p className="modal-subtitle">
              No: {step || nextStepForCategory(category)} · 줄바꿈과 빈 줄이 원문 그대로 보존됩니다.
            </p>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="창 닫기">
            ✕
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}

          <div className="form-field">
            <label htmlFor="ci-category" className="form-label">
              카테고리
            </label>
            <select
              id="ci-category"
              className="form-input"
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value as ContentCategory)}
            >
              {CONTENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="ci-step" className="form-label">
              번호 (메뉴명-YYYY-NN 자동 부여)
            </label>
            <input
              id="ci-step"
              type="text"
              className="form-input"
              value={step || nextStepForCategory(category)}
              readOnly
              aria-readonly="true"
            />
          </div>

          <div className="form-field">
            <label htmlFor="ci-title" className="form-label">
              제목
            </label>
            <input
              id="ci-title"
              type="text"
              className="form-input"
              value={title ?? ''}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          <div className="form-field">
            <label htmlFor="ci-subtitle" className="form-label">
              부제 / 한 줄 요약 (선택)
            </label>
            <input
              id="ci-subtitle"
              type="text"
              className="form-input"
              value={subtitle ?? ''}
              onChange={(e) => setSubtitle(e.target.value)}
            />
          </div>

          {isArtworks && (
            <>
              <div className="form-field">
                <label htmlFor="ci-art-file" className="form-label">
                  AI 이미지 등록 (PC 파일 선택 또는 외부 URL 입력)
                </label>
                <input
                  id="ci-art-file"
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
                  id="ci-media"
                  type="url"
                  className="form-input"
                  value={mediaUrl ?? ''}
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
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleClearImage}
                    >
                      이미지 제거
                    </button>
                  </div>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="ci-prompt" className="form-label">
                  프롬프트
                </label>
                <textarea
                  id="ci-prompt"
                  className="form-textarea"
                  value={promptText ?? ''}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="한글 또는 영문 프롬프트를 입력하세요"
                />
              </div>
            </>
          )}

          <div className="form-field">
            <label htmlFor="ci-desc" className="form-label">
              {isArtworks
                ? '작품 노트 (사용 도구·태그 포함 자유 작성, 줄바꿈 보존)'
                : isMusic
                  ? '가사(선택)'
                  : '본문 / 설명 (줄바꿈 보존)'}
            </label>
            <RichTextArea
              id="ci-desc"
              rows={isMusic ? 5 : 6}
              className={`form-textarea ${isMusic ? 'form-textarea-music' : 'form-textarea-lg'}`}
              value={description ?? ''}
              onChange={setDescription}
            />
          </div>

          {!isArtworks && (
            <div className="form-field">
              <label htmlFor="ci-tags" className="form-label">
                {isMusic ? '스타일' : '태그 (쉼표 또는 #태그로 구분)'}
              </label>
              {isMusic ? (
                <textarea
                  id="ci-tags"
                  rows={5}
                  className="form-textarea form-textarea-music"
                  value={tagsRaw ?? ''}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="스타일 설명, 장르, 악기 구성 등을 자유롭게 입력하세요"
                />
              ) : (
                <input
                  id="ci-tags"
                  type="text"
                  className="form-input"
                  value={tagsRaw ?? ''}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="예: #프롬프트 #AI영상"
                />
              )}
            </div>
          )}

          {(isArtworks || isMusic) && (
            <div className="form-field">
              <label htmlFor="ci-artist" className="form-label">
                서명 / 아티스트 (선택)
              </label>
              <input
                id="ci-artist"
                type="text"
                className="form-input"
                value={artist ?? ''}
                onChange={(e) => setArtist(e.target.value)}
              />
            </div>
          )}

          {!isArtworks && !isCinema && (
            <div className="form-field">
              <label htmlFor="ci-media" className="form-label">
                이미지 / 썸네일 URL (선택)
              </label>
              {isAppLab && (
                <input
                  id="ci-app-image-file"
                  type="file"
                  accept="image/*"
                  className="form-input"
                  onChange={handleImageFileChange}
                />
              )}
              {isAppLab && isOptimizing && (
                <p className="modal-subtitle" style={{ margin: 0 }}>
                  이미지 최적화 중...
                </p>
              )}
              {isAppLab && uploadedFileName && !isOptimizing && (
                <p className="modal-subtitle" style={{ margin: 0 }}>
                  선택된 파일: <strong>{uploadedFileName}</strong>
                </p>
              )}
              <input
                id="ci-media"
                type="url"
                className="form-input"
                value={mediaUrl ?? ''}
                onChange={(e) => {
                  setMediaUrl(e.target.value);
                  if (uploadedImageData) {
                    setUploadedImageData('');
                    setUploadedFileName('');
                  }
                }}
                placeholder="https://..."
              />
              {isAppLab && previewSrc && (
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                  <div className="art-upload-preview">
                    <img src={previewSrc} alt="업로드 이미지 미리보기" />
                  </div>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleClearImage}
                  >
                    이미지 제거
                  </button>
                </div>
              )}
            </div>
          )}

          {isMusic && (
            <div className="form-field">
              <label htmlFor="ci-audio-file" className="form-label">
                파일 업로드 (음악 파일 선택)
              </label>
              <input
                id="ci-audio-file"
                type="file"
                accept="audio/*,.mp3,.wav,.m4a,.ogg"
                className="form-input"
                onChange={handleAudioFileChange}
              />
              {uploadedAudioName && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span className="modal-subtitle" style={{ margin: 0 }}>
                    선택된 파일: <strong>{uploadedAudioName}</strong>
                  </span>
                  <button type="button" className="card-edit-btn" onClick={handleClearAudio}>
                    파일 제거
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="ci-external" className="form-label">
              외부 링크
            </label>
            <input
              id="ci-external"
              type="url"
              className="form-input"
              value={externalUrl ?? ''}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="modal-actions">
            {isEdit && (
              <button
                type="button"
                className="btn-danger"
                onClick={() => {
                  onDelete(target.item.id);
                  onClose();
                }}
              >
                삭제
              </button>
            )}
            <div className="modal-actions-right">
              <button type="button" className="btn-secondary" onClick={onClose}>
                취소
              </button>
              <button type="submit" className="btn-primary">
                {isEdit ? '수정 저장' : '추가'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
