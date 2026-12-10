import { useState, type ChangeEvent } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { uploadMediaToStorage } from '../services/blogService';
import { readFileAsDataUrl } from '../utils/audioStorage';

interface AudioFileUploaderProps {
  inputId: string;
  label?: string;
  audioUrl: string;
  audioFileName: string;
  uploadFileNameHint?: string;
  onChange: (next: {
    audioUrl: string;
    uploadedAudioData: string;
    audioFileName: string;
    removed: boolean;
  }) => void;
  onBusyChange?: (busy: boolean) => void;
}

export function AudioFileUploader({
  inputId,
  label = '오디오 URL 또는 음악 파일 업로드 (선택)',
  audioUrl,
  audioFileName,
  uploadFileNameHint,
  onChange,
  onBusyChange,
}: AudioFileUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [uploadError, setUploadError] = useState('');

  const setBusy = (busy: boolean) => {
    setIsUploading(busy);
    onBusyChange?.(busy);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadError('');
    setStatusMessage('오디오 업로드 중...');
    setBusy(true);

    try {
      let hasSupabaseSession = false;
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        hasSupabaseSession = Boolean(data.session);
      }

      if (hasSupabaseSession) {
        const result = await uploadMediaToStorage(
          file,
          'audio',
          uploadFileNameHint || file.name,
        );
        if (result.url) {
          onChange({
            audioUrl: result.url,
            uploadedAudioData: '',
            audioFileName: file.name,
            removed: false,
          });
          setStatusMessage('Supabase Storage 오디오 업로드 완료');
        } else {
          setStatusMessage('');
          setUploadError(
            result.error || '오디오 업로드에 실패했습니다. 잠시 후 다시 시도해 주세요.',
          );
        }
        return;
      }

      const dataUrl = await readFileAsDataUrl(file);
      onChange({
        audioUrl: '',
        uploadedAudioData: dataUrl,
        audioFileName: file.name,
        removed: false,
      });
      setStatusMessage('로컬 오디오 준비 완료');
    } catch (err) {
      setStatusMessage('');
      setUploadError(
        `음악 파일을 읽을 수 없습니다: ${err instanceof Error ? err.message : '다른 오디오 파일을 선택해 주세요.'}`,
      );
    } finally {
      setBusy(false);
    }
  };

  const handleClear = () => {
    setUploadError('');
    setStatusMessage('');
    onChange({
      audioUrl: '',
      uploadedAudioData: '',
      audioFileName: '',
      removed: true,
    });
  };

  return (
    <div className="form-field">
      <label htmlFor={`${inputId}-url`} className="form-label">
        {label}
      </label>

      <div className="image-uploader-row">
        <input
          id={`${inputId}-url`}
          type="url"
          className="form-input image-uploader-url-input"
          value={audioUrl}
          onChange={(e) => {
            setUploadError('');
            setStatusMessage('');
            const nextUrl = e.target.value;
            onChange({
              audioUrl: nextUrl,
              uploadedAudioData: '',
              audioFileName: nextUrl.trim() ? '' : audioFileName,
              removed: !nextUrl.trim(),
            });
          }}
          placeholder="https://... (.mp3, .wav, .m4a, .ogg)"
          disabled={isUploading}
        />

        <label
          htmlFor={inputId}
          className={`btn-secondary image-uploader-file-btn ${isUploading ? 'is-disabled' : ''}`}
        >
          {isUploading ? '업로드 중...' : '음악 파일 선택'}
          <input
            id={inputId}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.ogg"
            className="sr-only"
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </label>
      </div>

      <p className="image-uploader-hint">
        지원 형식: MP3, WAV, M4A, OGG · 관리자 로그인 시 Supabase Storage에 직접 저장됩니다.
      </p>

      {statusMessage && !uploadError && (
        <p className="image-uploader-status" role="status">
          {statusMessage}
        </p>
      )}

      {uploadError && (
        <p className="form-error" role="alert" style={{ margin: 0 }}>
          {uploadError}
        </p>
      )}

      {(audioFileName || audioUrl) && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <span className="modal-subtitle" style={{ margin: 0, wordBreak: 'break-all' }}>
            첨부된 음원: <strong>{audioFileName || audioUrl}</strong>
          </span>
          <button
            type="button"
            className="card-edit-btn"
            onClick={handleClear}
            disabled={isUploading}
          >
            파일 제거
          </button>
        </div>
      )}
    </div>
  );
}
