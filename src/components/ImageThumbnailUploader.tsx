import { useState, type ChangeEvent } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { uploadMediaToStorage } from '../services/blogService';
import { readFileAsDataUrl } from '../utils/audioStorage';
import { resolveAssetUrl } from '../utils/contentHelpers';
import { compressImageFile } from '../utils/imageCompression';

interface ImageThumbnailUploaderProps {
  inputId: string;
  label?: string;
  placeholder?: string;
  imageUrl: string;
  uploadedImageData: string;
  uploadedFileName: string;
  uploadFileNameHint?: string;
  onChange: (next: {
    imageUrl: string;
    uploadedImageData: string;
    uploadedFileName: string;
  }) => void;
  onBusyChange?: (busy: boolean) => void;
}

export function ImageThumbnailUploader({
  inputId,
  label = '이미지 / 썸네일 URL (선택)',
  placeholder = 'https://...',
  imageUrl,
  uploadedImageData,
  uploadedFileName,
  uploadFileNameHint,
  onChange,
  onBusyChange,
}: ImageThumbnailUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [uploadError, setUploadError] = useState('');

  const previewSrc = uploadedImageData || resolveAssetUrl(imageUrl);

  const setBusy = (busy: boolean) => {
    setIsUploading(busy);
    onBusyChange?.(busy);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadError('');
    setStatusMessage('업로드 중...');
    setBusy(true);

    try {
      const isGif = file.type === 'image/gif';
      const localDataUrl = isGif
        ? await readFileAsDataUrl(file)
        : await compressImageFile(file, 1400, 0.82);

      let hasSupabaseSession = false;
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        hasSupabaseSession = Boolean(data.session);
      }

      if (hasSupabaseSession) {
        const uploadPayload: File | string = isGif ? file : localDataUrl;
        const result = await uploadMediaToStorage(
          uploadPayload,
          'thumbnails',
          uploadFileNameHint || file.name,
        );
        if (result.url) {
          onChange({
            imageUrl: result.url,
            uploadedImageData: '',
            uploadedFileName: file.name,
          });
          setStatusMessage('Supabase Storage 업로드 완료');
        } else {
          setStatusMessage('');
          setUploadError(
            result.error || 'Supabase Storage 업로드에 실패했습니다. 잠시 후 다시 시도해 주세요.',
          );
        }
        return;
      }

      onChange({
        imageUrl: '',
        uploadedImageData: localDataUrl,
        uploadedFileName: file.name,
      });
      setStatusMessage('로컬 이미지 적용됨');
    } catch (err) {
      setStatusMessage('');
      setUploadError(
        `이미지 파일을 처리할 수 없습니다: ${err instanceof Error ? err.message : '다른 이미지를 선택해 주세요.'}`,
      );
    } finally {
      setBusy(false);
    }
  };

  const handleClear = () => {
    setUploadError('');
    setStatusMessage('');
    onChange({
      imageUrl: '',
      uploadedImageData: '',
      uploadedFileName: '',
    });
  };

  return (
    <div className="form-field">
      <label htmlFor={inputId} className="form-label">
        {label}
      </label>

      <div className="image-uploader-row">
        <input
          id={inputId}
          type="url"
          className="form-input image-uploader-url-input"
          value={imageUrl}
          onChange={(e) => {
            setUploadError('');
            setStatusMessage('');
            onChange({
              imageUrl: e.target.value,
              uploadedImageData: '',
              uploadedFileName: '',
            });
          }}
          placeholder={placeholder}
          disabled={isUploading}
        />

        <label
          htmlFor={`${inputId}-file`}
          className={`btn-secondary image-uploader-file-btn ${isUploading ? 'is-disabled' : ''}`}
        >
          {isUploading ? '업로드 중...' : '이미지 파일 선택'}
          <input
            id={`${inputId}-file`}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </label>
      </div>

      <p className="image-uploader-hint">
        지원 형식: JPG, PNG, WEBP, GIF · 권장 용량 5MB 이하 (자동 최적화)
      </p>

      {(statusMessage || uploadedFileName) && !uploadError && (
        <p className="image-uploader-status" role="status">
          {statusMessage ? `${statusMessage}` : ''}
          {statusMessage && uploadedFileName ? ' · ' : ''}
          {uploadedFileName ? (
            <span>
              선택된 파일: <strong>{uploadedFileName}</strong>
            </span>
          ) : null}
        </p>
      )}

      {uploadError && (
        <p className="form-error" role="alert" style={{ margin: 0 }}>
          {uploadError}
        </p>
      )}

      {previewSrc && (
        <div className="image-uploader-preview-row">
          <div className="art-upload-preview image-uploader-thumb">
            <img src={previewSrc} alt="업로드 이미지 미리보기" />
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleClear}
            disabled={isUploading}
          >
            이미지 지우기
          </button>
        </div>
      )}
    </div>
  );
}
