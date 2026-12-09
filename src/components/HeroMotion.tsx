import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const WORKFLOW_SCENARIOS = [
  {
    label: 'AGENTIC -> MULTIMODAL',
    steps: [
      'step[01] : 에이전트 목표 설정 & 컨텍스트 설계',
      'step[02] : 멀티모달 생성 & 인터랙티브 코드 제작',
      'step[03] : 피지컬·실전 환경 검증 & 아카이빙',
    ],
  },
  {
    label: 'SYSTEM -> ARCHIVE',
    steps: [
      'step[01] : 가설 수립 & 프롬프트 아키텍처',
      'step[02] : 웹 앱·에이전트 모듈 프로토타이핑',
      'step[03] : 영상·아트·오디오 통합 릴리즈',
    ],
  },
  {
    label: 'INTENT -> CREATION',
    steps: [
      'step[01] : 창작 의도 정의 & 레퍼런스 설계',
      'step[02] : AI 에이전트·모델 오케스트레이션',
      'step[03] : 큐레이션·검증 및 실전 프로덕션',
    ],
  },
] as const;

const CYCLE_INTERVAL_MS = 4600;

export function HeroMotion() {
  const reducedMotion = usePrefersReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (reducedMotion || isHovered) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % WORKFLOW_SCENARIOS.length);
    }, CYCLE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isHovered, activeIdx]);

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % WORKFLOW_SCENARIOS.length);
  };

  const current = WORKFLOW_SCENARIOS[activeIdx];

  return (
    <div
      className="hero-motion-card"
      aria-label="프롬프트와 코드 워크플로 프리뷰"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="hero-motion-header">
        <span className="hero-motion-dot" aria-hidden="true" />
        <span className="hero-motion-tag">{current.label}</span>
        <button
          type="button"
          className="hero-motion-switch"
          onClick={handleNext}
          aria-label="프리뷰 시나리오 전환"
        >
          전환 ↻
        </button>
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
          {current.steps.map((line) => (
            <span key={line} className="hero-motion-line">
              {line}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
