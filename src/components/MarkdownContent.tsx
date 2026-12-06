import { Fragment, type ReactNode } from 'react';

interface MarkdownContentProps {
  text: string;
  className?: string;
}

const INLINE_TOKEN_REGEX = /(\+\+\+[\s\S]+?\+\+\+|\+\+[\s\S]+?\+\+|\*\*[^*\n]+?\*\*|`[^`\n]+?`|https?:\/\/[^\s<>"']+)/g;

function renderTextWithLineBreaks(text: string): ReactNode {
  const segments = text.split('\n');
  return segments.map((seg, idx) => (
    <Fragment key={idx}>
      {idx > 0 && <br />}
      {seg}
    </Fragment>
  ));
}

function renderInline(line: string, depth = 0): ReactNode {
  if (depth > 4) return renderTextWithLineBreaks(line);
  const parts = line.split(INLINE_TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (part.startsWith('+++') && part.endsWith('+++') && part.length > 6) {
      return (
        <span key={idx} className="md-text-xl">
          {renderInline(part.slice(3, -3), depth + 1)}
        </span>
      );
    }
    if (part.startsWith('++') && part.endsWith('++') && part.length > 4) {
      return (
        <span key={idx} className="md-text-lg">
          {renderInline(part.slice(2, -2), depth + 1)}
        </span>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{renderInline(part.slice(2, -2), depth + 1)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="md-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('http://') || part.startsWith('https://')) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="workflow-external-link"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </a>
      );
    }
    return <Fragment key={idx}>{renderTextWithLineBreaks(part)}</Fragment>;
  });
}

export function MarkdownContent({ text, className = '' }: MarkdownContentProps) {
  const lines = (text ?? '').replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInline(headingMatch[2]);
      if (level === 1) {
        blocks.push(
          <h2 key={blocks.length} className="md-h1">
            {content}
          </h2>,
        );
      } else if (level === 2) {
        blocks.push(
          <h3 key={blocks.length} className="md-h2">
            {content}
          </h3>,
        );
      } else {
        blocks.push(
          <h4 key={blocks.length} className="md-h3">
            {content}
          </h4>,
        );
      }
      i += 1;
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={blocks.length} className="md-list">
          {items.map((itemText, idx) => (
            <li key={idx}>{renderInline(itemText)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={blocks.length} className="md-list">
          {items.map((itemText, idx) => (
            <li key={idx}>{renderInline(itemText)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,3})\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }

    blocks.push(
      <p key={blocks.length} className="md-paragraph">
        {renderInline(paraLines.join('\n'))}
      </p>,
    );
  }

  return <div className={`md-content ${className}`.trim()}>{blocks}</div>;
}
