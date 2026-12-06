import { useRef, useState, type KeyboardEvent } from 'react';
import { MarkdownContent } from './MarkdownContent';

interface RichTextAreaProps {
  id: string;
  value: string;
  onChange: (nextValue: string) => void;
  rows?: number;
  className?: string;
  placeholder?: string;
}

function wrapLines(text: string, marker: string): string {
  return text
    .split('\n')
    .map((line) => {
      if (!line.trim()) return line;
      if (line.startsWith(marker) && line.endsWith(marker) && line.length > marker.length * 2) {
        return line;
      }
      return `${marker}${line}${marker}`;
    })
    .join('\n');
}

export function RichTextArea({
  id,
  value,
  onChange,
  rows = 6,
  className = 'form-textarea form-textarea-lg',
  placeholder,
}: RichTextAreaProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [selectionHint, setSelectionHint] = useState<string | null>(null);

  const restoreSelection = (start: number, end: number) => {
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(start, end);
    });
  };

  const showNoSelectionNotice = (actionLabel: string) => {
    setSelectionHint(`${actionLabel}를 적용할 문장이나 단어를 먼저 드래그해 선택해 주세요.`);
  };

  const toggleBold = () => {
    const el = textareaRef.current;
    if (!el) return;
    setSelectionHint(null);
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const selected = value.slice(start, end);

    if (
      start >= 2 &&
      value.slice(start - 2, start) === '**' &&
      value.slice(end, end + 2) === '**'
    ) {
      const next = value.slice(0, start - 2) + selected + value.slice(end + 2);
      onChange(next);
      restoreSelection(start - 2, end - 2);
      return;
    }

    if (selected.startsWith('**') && selected.endsWith('**') && selected.length > 4) {
      const inner = selected.slice(2, -2);
      const next = value.slice(0, start) + inner + value.slice(end);
      onChange(next);
      restoreSelection(start, start + inner.length);
      return;
    }

    if (start === end) {
      showNoSelectionNotice('굵게(Bold)');
      return;
    }

    const wrapped = selected.includes('\n')
      ? wrapLines(selected, '**')
      : `**${selected}**`;
    const next = value.slice(0, start) + wrapped + value.slice(end);
    onChange(next);
    restoreSelection(start, start + wrapped.length);
  };

  const applyEnlarge = () => {
    const el = textareaRef.current;
    if (!el) return;
    setSelectionHint(null);
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const selected = value.slice(start, end);

    if (
      start >= 3 &&
      value.slice(start - 3, start) === '+++' &&
      value.slice(end, end + 3) === '+++'
    ) {
      return;
    }
    if (
      start >= 2 &&
      value.slice(start - 2, start) === '++' &&
      value.slice(end, end + 2) === '++'
    ) {
      const next = `${value.slice(0, start - 2)}+++${selected}+++${value.slice(end + 2)}`;
      onChange(next);
      restoreSelection(start + 1, end + 1);
      return;
    }
    if (selected.startsWith('+++') && selected.endsWith('+++')) {
      return;
    }
    if (selected.startsWith('++') && selected.endsWith('++') && selected.length > 4) {
      const inner = selected.slice(2, -2);
      const next = `${value.slice(0, start)}+++${inner}+++${value.slice(end)}`;
      onChange(next);
      restoreSelection(start, start + inner.length + 6);
      return;
    }

    if (start === end) {
      showNoSelectionNotice('글자 확대');
      return;
    }

    const wrapped = `++${selected}++`;
    const next = `${value.slice(0, start)}${wrapped}${value.slice(end)}`;
    onChange(next);
    restoreSelection(start + 2, start + 2 + selected.length);
  };

  const applyShrink = () => {
    const el = textareaRef.current;
    if (!el) return;
    setSelectionHint(null);
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const selected = value.slice(start, end);

    if (
      start >= 3 &&
      value.slice(start - 3, start) === '+++' &&
      value.slice(end, end + 3) === '+++'
    ) {
      const next = `${value.slice(0, start - 3)}++${selected}++${value.slice(end + 3)}`;
      onChange(next);
      restoreSelection(start - 1, end - 1);
      return;
    }
    if (
      start >= 2 &&
      value.slice(start - 2, start) === '++' &&
      value.slice(end, end + 2) === '++'
    ) {
      const next = value.slice(0, start - 2) + selected + value.slice(end + 2);
      onChange(next);
      restoreSelection(start - 2, end - 2);
      return;
    }
    if (selected.startsWith('+++') && selected.endsWith('+++') && selected.length > 6) {
      const inner = selected.slice(3, -3);
      const next = `${value.slice(0, start)}++${inner}++${value.slice(end)}`;
      onChange(next);
      restoreSelection(start, start + inner.length + 4);
      return;
    }
    if (selected.startsWith('++') && selected.endsWith('++') && selected.length > 4) {
      const inner = selected.slice(2, -2);
      const next = value.slice(0, start) + inner + value.slice(end);
      onChange(next);
      restoreSelection(start, start + inner.length);
      return;
    }

    if (start === end) {
      showNoSelectionNotice('글자 축소');
    }
  };

  const toggleHeading = () => {
    const el = textareaRef.current;
    if (!el) return;
    setSelectionHint(null);
    const start = el.selectionStart ?? value.length;
    const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const lineEndIdx = value.indexOf('\n', start);
    const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;
    const line = value.slice(lineStart, lineEnd);

    if (line.startsWith('## ')) {
      const next = value.slice(0, lineStart) + line.slice(3) + value.slice(lineEnd);
      onChange(next);
      restoreSelection(Math.max(lineStart, start - 3), Math.max(lineStart, start - 3));
    } else {
      const next = `${value.slice(0, lineStart)}## ${line}${value.slice(lineEnd)}`;
      onChange(next);
      restoreSelection(start + 3, start + 3);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
      event.preventDefault();
      toggleBold();
    }
  };

  return (
    <div className="rich-editor-wrap">
      <div className="rich-toolbar" role="toolbar" aria-label="선택 구간 서식 도구">
        <button
          type="button"
          className="rich-tool-btn"
          onClick={toggleBold}
          title="선택 텍스트 굵게 (Ctrl/Cmd + B)"
          aria-label="선택 텍스트 굵게 (Ctrl+B)"
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className="rich-tool-btn"
          onClick={toggleHeading}
          title="현재 줄 소제목 (## )"
          aria-label="소제목 토글"
        >
          H
        </button>
        <button
          type="button"
          className="rich-tool-btn"
          onClick={applyEnlarge}
          title="선택 구간 글자 확대 (1.2x → 1.4x)"
          aria-label="선택 구간 글자 확대"
        >
          A+
        </button>
        <button
          type="button"
          className="rich-tool-btn"
          onClick={applyShrink}
          title="선택 구간 글자 축소 / 기본 크기"
          aria-label="선택 구간 글자 축소"
        >
          A-
        </button>
        <button
          type="button"
          className={`rich-tool-btn rich-preview-toggle ${showPreview ? 'is-active' : ''}`}
          aria-pressed={showPreview}
          onClick={() => setShowPreview((prev) => !prev)}
        >
          {showPreview ? '편집기' : '미리보기'}
        </button>
      </div>

      {selectionHint && !showPreview && (
        <p className="rich-selection-hint" role="status">
          {selectionHint}
        </p>
      )}

      {showPreview ? (
        <div className="rich-preview-pane">
          {value.trim() ? (
            <MarkdownContent text={value} />
          ) : (
            <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              미리볼 내용이 없습니다.
            </span>
          )}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          id={id}
          rows={rows}
          className={className}
          value={value}
          onChange={(e) => {
            if (selectionHint) setSelectionHint(null);
            onChange(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}
