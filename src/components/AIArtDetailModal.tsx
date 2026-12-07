import { useEffect, useState } from 'react';
import type { ContentItem } from '../types/blog';
import { isRecentItem, mergePrompts, resolveAssetUrl } from '../utils/contentHelpers';
import { MarkdownContent } from './MarkdownContent';
import './Modal.css';

interface AIArtDetailModalProps {
  item: ContentItem | null;
  onClose: () => void;
  onEdit?: (item: ContentItem) => void;
}

export function AIArtDetailModal({ item, onClose, onEdit }: AIArtDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setCopied(false);
    setImgFailed(false);
  }, [item]);

  if (!item) return null;

  const imgSrc = resolveAssetUrl(item.imageUrl || item.mediaUrl);
  const mergedPrompt = mergePrompts(item.promptEn, item.promptKo, item.prompt);
  const isRecent = isRecentItem(item.createdAt);

  const handleCopy = async () => {
    if (!mergedPrompt) return;
    try {
      await navigator.clipboard.writeText(mergedPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="art-detail-title">
      <div className="modal-panel art-detail-modal">
        <div className="modal-header">
          <div>
            <div className="item-meta-left" style={{ marginBottom: 6 }}>
              <span className="item-step-label">No: {item.step}</span>
              {isRecent && <span className="workflow-new-badge">최신</span>}
            </div>
            <h2 id="art-detail-title" className="modal-title">
              {item.title}
            </h2>
            {item.subtitle && <p className="modal-subtitle">{item.subtitle}</p>}
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>

        <div className="art-detail-split">
          <div className="art-detail-image-box">
            {imgSrc && !imgFailed ? (
              <img
                src={imgSrc}
                alt={item.title}
                className="art-detail-full-img"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div className="art-detail-empty-img">
                <span>AI Artwork</span>
                <small>
                  {imgFailed
                    ? "로컬 원본 파일이 필요한 항목입니다. '수정'에서 파일을 다시 선택하거나 원본 파일이 있는 PC에서 동기화하세요."
                    : '수정 버튼을 눌러 이미지를 등록할 수 있습니다'}
                </small>
              </div>
            )}
          </div>

          <div className="art-detail-info">
            <div>
              <strong className="art-detail-section-label">작품 노트</strong>
              <MarkdownContent text={item.description} />
            </div>

            {mergedPrompt && (
              <div className="prompt-copy-box">
                <div className="prompt-copy-header">
                  <strong>프롬프트</strong>
                  <button
                    type="button"
                    className="card-edit-btn"
                    onClick={handleCopy}
                  >
                    {copied ? '복사됨 ✓' : '복사'}
                  </button>
                </div>
                <pre className="prompt-copy-text">{mergedPrompt}</pre>
              </div>
            )}
          </div>
        </div>

        <div className="modal-actions">
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            by {item.artist || 'Aromia'}
          </span>
          <div className="modal-actions-right">
            {onEdit && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  onClose();
                  onEdit(item);
                }}
              >
                수정
              </button>
            )}
            <button type="button" className="btn-primary" onClick={onClose}>
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
