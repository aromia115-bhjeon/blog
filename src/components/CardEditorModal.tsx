import { useEffect, useState, type FormEvent } from 'react';
import { CONTENT_CATEGORIES } from '../data/blogData';
import type {
  BlogPostCard,
  CoreTrack,
  EditableSectionType,
  FeaturedPost,
  WorkflowStep,
} from '../types/blog';
import { LEGACY_FALLBACK_CREATED_AT, extractYearAndSeq } from '../utils/portfolioStep';
import { RichTextArea } from './RichTextArea';
import './Modal.css';

export type EditorTarget =
  | { section: 'app-tool'; mode: 'add'; item?: undefined }
  | { section: 'app-tool'; mode: 'edit'; item: CoreTrack }
  | { section: 'portfolio'; mode: 'add'; item?: undefined }
  | { section: 'portfolio'; mode: 'edit'; item: WorkflowStep }
  | { section: 'blog'; mode: 'add'; item?: undefined }
  | { section: 'blog'; mode: 'edit'; item: BlogPostCard }
  | { section: 'recent-works'; mode: 'add'; item?: undefined }
  | { section: 'recent-works'; mode: 'edit'; item: FeaturedPost };

interface CardEditorModalProps {
  target: EditorTarget | null;
  nextPortfolioStep: string;
  onClose: () => void;
  onSaveAppTool: (item: CoreTrack, isNew: boolean) => void;
  onDeleteAppTool: (id: string) => void;
  onSavePortfolio: (item: WorkflowStep, isNew: boolean, originalStep?: string) => void;
  onDeletePortfolio: (step: string) => void;
  onSaveBlog: (item: BlogPostCard, isNew: boolean) => void;
  onDeleteBlog: (id: string) => void;
  onSaveRecentWork: (item: FeaturedPost, isNew: boolean) => void;
  onDeleteRecentWork: (id: string) => void;
}

const SECTION_TITLES: Record<EditableSectionType, string> = {
  'app-tool': 'App Lab',
  portfolio: 'Portfolio',
  blog: 'Blog',
  'recent-works': 'Recent Works',
};

function safeTrim(value?: string | null): string {
  return (value ?? '').trim();
}

function parseTagList(raw?: string | null, stripHash = false): string[] {
  const trimmed = safeTrim(raw);
  if (!trimmed) return [];

  const tokens = trimmed.includes(',')
    ? trimmed.split(',')
    : trimmed.includes('#')
      ? trimmed.split(/(?=#)|[\s]+/)
      : [trimmed];

  return tokens
    .map((token) => safeTrim(token))
    .map((token) => (stripHash ? token.replace(/^#+/, '') : token))
    .filter(Boolean);
}

export function CardEditorModal({
  target,
  nextPortfolioStep,
  onClose,
  onSaveAppTool,
  onDeleteAppTool,
  onSavePortfolio,
  onDeletePortfolio,
  onSaveBlog,
  onDeleteBlog,
  onSaveRecentWork,
  onDeleteRecentWork,
}: CardEditorModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsOrTools, setTagsOrTools] = useState('');
  const [extraField, setExtraField] = useState('');
  const [statusOrDate, setStatusOrDate] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!target) return;
    setFormError('');
    if (target.section === 'app-tool') {
      if (target.mode === 'edit') {
        setTitle(target.item.title ?? '');
        setDescription(target.item.description ?? '');
        setTagsOrTools((target.item.mappedCategories ?? []).join(', '));
      } else {
        setTitle('');
        setDescription('');
        setTagsOrTools('App Lab');
      }
    } else if (target.section === 'portfolio') {
      if (target.mode === 'edit') {
        setCategory(target.item.step ?? nextPortfolioStep ?? '');
        setTitle(target.item.title ?? '');
        setSubtitle(target.item.subtitle ?? '');
        setDescription(target.item.description ?? '');
        setTagsOrTools((target.item.tools ?? []).join(', '));
        setExtraField(target.item.output ?? '');
      } else {
        setCategory(nextPortfolioStep ?? `${new Date().getFullYear()}-01`);
        setTitle('');
        setSubtitle('');
        setDescription('');
        setTagsOrTools('React, TypeScript');
        setExtraField('');
      }
    } else if (target.section === 'blog') {
      if (target.mode === 'edit') {
        setCategory(target.item.category ?? 'Notes');
        setTitle(target.item.title ?? '');
        setDescription(target.item.summary ?? '');
        setStatusOrDate(target.item.publishedAt ?? '');
      } else {
        setCategory('Notes');
        setTitle('');
        setDescription('');
        setStatusOrDate(new Date().toISOString().slice(0, 10));
      }
    } else if (target.section === 'recent-works') {
      if (target.mode === 'edit') {
        setCategory(target.item.category ?? 'App Lab');
        setTitle(target.item.title ?? '');
        setDescription(target.item.summary ?? '');
        setStatusOrDate(target.item.status ?? '');
        setExtraField(target.item.publishedAt ?? '');
        setLinkUrl(target.item.link ?? '');
      } else {
        setCategory('App Lab');
        setTitle('');
        setDescription('');
        setStatusOrDate('진행 중');
        setExtraField(new Date().toISOString().slice(0, 10));
        setLinkUrl('');
      }
    }
  }, [target, nextPortfolioStep]);

  if (!target) return null;

  const isEdit = target.mode === 'edit';
  const sectionName = SECTION_TITLES[target.section];

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError('');

    const cleanTitle = safeTrim(title);
    const cleanDescription = safeTrim(description);
    const cleanCategory = safeTrim(category);
    const cleanSubtitle = safeTrim(subtitle);
    const cleanExtra = safeTrim(extraField);
    const cleanStatusOrDate = safeTrim(statusOrDate);
    const cleanLinkUrl = safeTrim(linkUrl);

    if (!cleanTitle) {
      const msg = '제목을 입력해 주세요.';
      console.warn('[CardEditorModal] Validation failed:', msg);
      setFormError(msg);
      return;
    }

    if (!cleanDescription) {
      const msg =
        target.section === 'app-tool' || target.section === 'portfolio'
          ? '설명을 입력해 주세요.'
          : '요약을 입력해 주세요.';
      console.warn('[CardEditorModal] Validation failed:', msg);
      setFormError(msg);
      return;
    }

    const listItems = parseTagList(tagsOrTools, target.section === 'app-tool');

    if (target.section === 'app-tool') {
      onSaveAppTool(
        {
          id: isEdit ? target.item.id : `track-${Date.now()}`,
          title: cleanTitle,
          description: cleanDescription,
          mappedCategories: listItems.length ? listItems : ['App Lab'],
          postCount: isEdit ? target.item.postCount : 1,
        },
        !isEdit,
      );
    } else if (target.section === 'portfolio') {
      const fallbackStep = safeTrim(nextPortfolioStep) || `Portfolio-${new Date().getFullYear()}-01`;
      const assignedStep = isEdit
        ? safeTrim(target.item.step) || fallbackStep
        : fallbackStep;
      const parsedYear = extractYearAndSeq(assignedStep, new Date().getFullYear()).year;
      onSavePortfolio(
        {
          id: isEdit ? (target.item.id ?? `portfolio-${Date.now()}`) : `portfolio-${Date.now()}`,
          step: assignedStep,
          year: isEdit ? (target.item.year ?? parsedYear) : parsedYear,
          createdAt: isEdit
            ? (target.item.createdAt ?? LEGACY_FALLBACK_CREATED_AT)
            : new Date().toISOString(),
          title: cleanTitle,
          subtitle: cleanSubtitle,
          description: cleanDescription,
          tools: listItems,
          output: cleanExtra || '프로젝트 산출물',
        },
        !isEdit,
        isEdit ? target.item.step : undefined,
      );
    } else if (target.section === 'blog') {
      onSaveBlog(
        {
          id: isEdit ? target.item.id : `blog-${Date.now()}`,
          category: cleanCategory || 'Notes',
          title: cleanTitle,
          summary: cleanDescription,
          publishedAt: cleanStatusOrDate || new Date().toISOString().slice(0, 10),
        },
        !isEdit,
      );
    } else if (target.section === 'recent-works') {
      onSaveRecentWork(
        {
          id: isEdit ? target.item.id : `featured-${Date.now()}`,
          category: cleanCategory || 'App Lab',
          title: cleanTitle,
          summary: cleanDescription,
          status: cleanStatusOrDate || '작성 중',
          publishedAt: cleanExtra || '업데이트 예정',
          link: cleanLinkUrl ? cleanLinkUrl : null,
          thumbnailLabel: cleanTitle || 'Project',
          accentTag: cleanCategory || 'App Lab',
        },
        !isEdit,
      );
    }
    onClose();
  };

  const handleDelete = () => {
    if (!isEdit) return;
    if (target.section === 'app-tool') onDeleteAppTool(target.item.id);
    if (target.section === 'portfolio') onDeletePortfolio(target.item.step);
    if (target.section === 'blog') onDeleteBlog(target.item.id);
    if (target.section === 'recent-works') onDeleteRecentWork(target.item.id);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="editor-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="editor-modal-title" className="modal-title">
              {sectionName} 카드 {isEdit ? '수정' : '추가'}
            </h2>
            <p className="modal-subtitle">
              {sectionName} 항목에 필요한 내용을 입력한 뒤 {isEdit ? '저장 또는 삭제' : '추가'}할 수
              있습니다.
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

          {(target.section === 'blog' ||
            target.section === 'recent-works' ||
            target.section === 'portfolio') && (
            <div className="form-field">
              <label htmlFor="editor-category" className="form-label">
                {target.section === 'portfolio' ? '단계 번호 (Portfolio-YYYY-NN 자동 부여)' : '카테고리'}
              </label>
              {target.section === 'portfolio' ? (
                <input
                  id="editor-category"
                  type="text"
                  className="form-input"
                  value={category || (isEdit ? (target.item.step ?? '') : (nextPortfolioStep ?? ''))}
                  onChange={(e) => setCategory(e.target.value)}
                  readOnly
                  aria-readonly="true"
                />
              ) : (
                <select
                  id="editor-category"
                  className="form-input"
                  value={category || CONTENT_CATEGORIES[0]}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CONTENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="editor-title" className="form-label">
              제목
            </label>
            <input
              id="editor-title"
              type="text"
              className="form-input"
              value={title ?? ''}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          {target.section === 'portfolio' && (
            <div className="form-field">
              <label htmlFor="editor-subtitle" className="form-label">
                부제 (선택)
              </label>
              <input
                id="editor-subtitle"
                type="text"
                className="form-input"
                value={subtitle ?? ''}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="간단한 부제를 입력하세요"
              />
            </div>
          )}

          <div className="form-field">
            <label htmlFor="editor-desc" className="form-label">
              {target.section === 'app-tool' || target.section === 'portfolio' ? '설명' : '요약'}
            </label>
            <RichTextArea
              id="editor-desc"
              rows={5}
              className="form-textarea form-textarea-lg"
              value={description ?? ''}
              onChange={setDescription}
            />
          </div>

          {(target.section === 'app-tool' || target.section === 'portfolio') && (
            <div className="form-field">
              <label htmlFor="editor-tags" className="form-label">
                {target.section === 'app-tool'
                  ? '연결 태그 (쉼표 또는 #태그로 구분)'
                  : '활용 도구 (쉼표 또는 #태그로 구분)'}
              </label>
              <input
                id="editor-tags"
                type="text"
                className="form-input"
                value={tagsOrTools ?? ''}
                onChange={(e) => setTagsOrTools(e.target.value)}
              />
            </div>
          )}

          {target.section === 'portfolio' && (
            <div className="form-field">
              <label htmlFor="editor-output" className="form-label">
                산출물
              </label>
              <input
                id="editor-output"
                type="text"
                className="form-input"
                value={extraField ?? ''}
                onChange={(e) => setExtraField(e.target.value)}
              />
            </div>
          )}

          {(target.section === 'blog' || target.section === 'recent-works') && (
            <div className="form-field">
              <label htmlFor="editor-status-date" className="form-label">
                {target.section === 'blog' ? '작성일' : '상태 (예: 작성 중, 완료)'}
              </label>
              <input
                id="editor-status-date"
                type="text"
                className="form-input"
                value={statusOrDate ?? ''}
                onChange={(e) => setStatusOrDate(e.target.value)}
              />
            </div>
          )}

          {target.section === 'recent-works' && (
            <>
              <div className="form-field">
                <label htmlFor="editor-published" className="form-label">
                  발행일 / 예정일
                </label>
                <input
                  id="editor-published"
                  type="text"
                  className="form-input"
                  value={extraField ?? ''}
                  onChange={(e) => setExtraField(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="editor-link" className="form-label">
                  연결 링크 (선택)
                </label>
                <input
                  id="editor-link"
                  type="url"
                  className="form-input"
                  value={linkUrl ?? ''}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </>
          )}

          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}

          <div className="modal-actions">
            {isEdit && (
              <button type="button" className="btn-danger" onClick={handleDelete}>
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
