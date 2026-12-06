import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const PROMPT_SNIPPETS = [
  {
    tag: 'PROMPT -> CODE',
    lines: [
      'role: "AI Creator & Developer"',
      'stack: ["React", "TypeScript", "Vite"]',
      'goal: "실무에 바로 쓰는 프롬프트와 코드"',
    ],
  },
  {
    tag: 'WORKFLOW -> STUDIO',
    lines: [
      'step[01]: 아이디어 정의 & 스케치',
      'step[02]: 에이전트 실험 & 튜닝',
      'step[03]: 웹·미디어 프로덕션',
    ],
  },
];

export function HeroMotion() {
  const reducedMotion = usePrefersReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PROMPT_SNIPPETS.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const current = PROMPT_SNIPPETS[activeIdx];

  return (
    <div className="hero-motion-card" aria-label="프롬프트와 코드 워크플로 프리뷰">
      <div className="hero-motion-header">
        <span className="hero-motion-dot" aria-hidden="true" />
        <span className="hero-motion-tag">{current.tag}</span>
        {!reducedMotion && (
          <button
            type="button"
            className="hero-motion-switch"
            onClick={() => setActiveIdx((prev) => (prev + 1) % PROMPT_SNIPPETS.length)}
            aria-label="프리뷰 스니펫 전환"
          >
            전환 ↻
          </button>
        )}
      </div>

      <svg
        className="hero-motion-svg"
        viewBox="0 0 360 120"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M24 60 H110 C140 60 140 28 175 28 H336"
          className="motion-path motion-path-1"
        />
        <path
          d="M24 60 H110 C140 60 140 92 175 92 H336"
          className="motion-path motion-path-2"
        />
        <circle cx="24" cy="60" r="5" className="motion-node" />
        <circle cx="175" cy="28" r="4" className="motion-node" />
        <circle cx="175" cy="92" r="4" className="motion-node" />
        <circle cx="336" cy="28" r="5" className="motion-node-accent" />
        <circle cx="336" cy="92" r="5" className="motion-node-accent" />
      </svg>

      <pre className="hero-motion-code">
        <code>
          {current.lines.map((line) => (
            <span key={line} className="hero-motion-line">
              {line}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
