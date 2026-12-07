import { useEffect, useState } from 'react';
import type { ContentItem } from '../types/blog';
import { isRecentItem, resolveAssetUrl } from '../utils/contentHelpers';
import { MarkdownContent } from './MarkdownContent';
import './Modal.css';

interface ContentDetailModalProps {
  item: ContentItem | null;
  onClose: () => void;
  onEdit?: (item: ContentItem) => void;
}

export function ContentDetailModal({ item, onClose, onEdit }: ContentDetailModalProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setCopiedPrompt(false);
    setImgFailed(false);
  }, [item]);

  if (!item) return null;

  const isRecent = isRecentItem(item.createdAt);
  const resolvedMediaUrl = resolveAssetUrl(item.imageUrl || item.mediaUrl);

  const handleCopyPrompt = async () => {
    if (!item.prompt) return;
    try {
      await navigator.clipboard.writeText(item.prompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      setCopiedPrompt(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-modal-title">
      <div className="modal-panel" style={{ maxWidth: 680 }}>
        <div className="modal-header">
          <div>
            <div className="item-meta-left" style={{ marginBottom: 6 }}>
              <span className="item-step-label">No: {item.step}</span>
              {isRecent && <span className="workflow-new-badge">최신</span>}
              <span className="post-category">{item.category}</span>
            </div>
            <h2 id="detail-modal-title" className="modal-title">
              {item.title}
            </h2>
            {item.subtitle && <p className="modal-subtitle">{item.subtitle}</p>}
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="닫기">
            ✕
          </button>
        </div>

        {resolvedMediaUrl && (
          <div
            style={{
              borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-subtle)',
              maxHeight: '80vh',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {imgFailed ? (
              <p style={{ padding: 20, margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                로컬 원본 파일이 필요한 항목입니다. &apos;수정&apos;에서 파일을 다시 선택하거나 원본 파일이 있는 PC에서 동기화하세요.
              </p>
            ) : (
              <img
                src={resolvedMediaUrl}
                alt={item.title}
                onError={() => setImgFailed(true)}
                style={{
                  maxWidth: '100%',
                  maxHeight: '80vh',
                  width: '100%',
                  height: 'auto',
                  objectFit: 'contain',
                }}
              />
            )}
          </div>
        )}

        <MarkdownContent text={item.description} />

        {item.prompt && (
          <div
            style={{
              padding: 14,
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 8,
              }}
            >
              <strong style={{ fontSize: '0.84rem' }}>생성 프롬프트</strong>
              <button type="button" className="card-edit-btn" onClick={handleCopyPrompt}>
                {copiedPrompt ? '복사됨 ✓' : '프롬프트 복사'}
              </button>
            </div>
            <code
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {item.prompt}
            </code>
          </div>
        )}

        {item.tags.length > 0 && (
          <div className="track-tags">
            {item.tags.map((tag) => (
              <span key={tag} className="track-tag">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="modal-actions">
          {item.externalUrl && (
            <a
              href={item.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              원본 링크 열기 ↗
            </a>
          )}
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
