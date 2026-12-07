import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import type { WorkflowStep } from '../types/blog';
import { extractYearAndSeq, isRecentPortfolioItem } from '../utils/portfolioStep';
import { MarkdownContent } from './MarkdownContent';
import './Workflow.css';

interface WorkflowProps {
  steps: WorkflowStep[];
  onAddClick?: () => void;
  onEditClick?: (step: WorkflowStep) => void;
}

const URL_REGEX = /(https?:\/\/[^\s<>"']+)/g;

function renderTextWithLinks(text: string): ReactNode {
  const parts = text.split(URL_REGEX);
  return parts.map((part, index) => {
    if (part.startsWith('http://') || part.startsWith('https://')) {
      return (
        <a
          key={`${part}-${index}`}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="workflow-external-link"
        >
          {part} <span aria-hidden="true">↗</span>
        </a>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function Workflow({ steps, onAddClick, onEditClick }: WorkflowProps) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const [activeIndex, setActiveIndex] = useState(0);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  const displaySteps = useMemo(() => {
    return [...steps].sort((a, b) => {
      const aParsed = extractYearAndSeq(a.step, 0);
      const bParsed = extractYearAndSeq(b.step, 0);
      if (bParsed.year !== aParsed.year) {
        return bParsed.year - aParsed.year;
      }
      return (bParsed.seq ?? 0) - (aParsed.seq ?? 0);
    });
  }, [steps]);

  cardRefs.current.length = displaySteps.length;

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute('data-step-index');
            if (idxAttr !== null) {
              setActiveIndex(Number(idxAttr));
            }
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.1 },
    );

    cardRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [displaySteps.length]);

  return (
    <section
      id="portfolio"
      ref={ref}
      className={`section reveal ${isVisible ? 'is-visible' : ''}`}
      aria-labelledby="workflow-heading"
    >
      <div className="container">
        <div className="workflow-layout">
          <div className="workflow-sticky">
            <div className="section-header" style={{ marginBottom: 12 }}>
              <span className="section-eyebrow">Portfolio · Creation Workflow</span>
              <h2 id="workflow-heading" className="section-title">
                아이디어에서 기록까지
              </h2>
              <p className="section-desc">
                아이디어 → 실험 → 제작 → 기록의 4단계 순환 흐름으로 모든 프로젝트와 글을 만듭니다.
              </p>
            </div>

            {onAddClick && (
              <div>
                <button type="button" className="btn-secondary" onClick={onAddClick}>
                  + 포트폴리오 카드 추가
                </button>
              </div>
            )}

            <ol className="workflow-step-nav" aria-label="제작 워크플로 단계">
              {displaySteps.map((item, index) => {
                const isRecent = isRecentPortfolioItem(item.createdAt);
                return (
                  <li
                    key={item.id ?? `${item.step}-${index}`}
                    className={`workflow-nav-item ${activeIndex === index ? 'is-active' : ''}`}
                  >
                    <span className="workflow-nav-num">{item.step}</span>
                    <span className="workflow-nav-title">{item.title}</span>
                    {isRecent && <span className="workflow-new-badge">최신</span>}
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="workflow-cards">
            {displaySteps.map((item, index) => {
              const isRecent = isRecentPortfolioItem(item.createdAt);
              return (
                <article
                  key={item.id ?? `${item.step}-${index}`}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  data-step-index={index}
                  className={`workflow-card ${activeIndex === index ? 'is-active' : ''}`}
                >
                  <div className="workflow-card-top">
                    <div className="workflow-card-badges">
                      <span className="workflow-step-badge">No: {item.step}</span>
                      {isRecent && <span className="workflow-new-badge">최신</span>}
                    </div>
                    <div className="workflow-card-meta">
                      <span className="workflow-output">
                        산출물: {renderTextWithLinks(item.output)}
                      </span>
                      {onEditClick && (
                        <button
                          type="button"
                          className="card-edit-btn"
                          onClick={() => onEditClick(item)}
                          aria-label={`${item.title} 카드 수정`}
                        >
                          수정
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="workflow-card-title">{item.title}</h3>
                  {item.subtitle && <p className="workflow-card-subtitle">{item.subtitle}</p>}
                  <MarkdownContent text={item.description} className="workflow-card-desc" />
                  <div className="workflow-tools" aria-label={`${item.title} 단계 활용 도구`}>
                    {item.tools.map((tool) => (
                      <span key={tool} className="workflow-tool-pill">
                        {tool}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
