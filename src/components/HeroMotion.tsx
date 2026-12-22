import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const WORKFLOW_SCENARIOS = [
  {
    label: 'SYSTEM -> ARCHIVE',
    steps: [
      '[1] : 가설 수립 & 프롬프트 아키텍처',
      '[2] : 웹 앱·에이전트 모듈 프로토타이핑',
      '[3] : 영상·아트·오디오 통합 릴리즈',
    ],
  },
  {
    label: 'AGENTIC -> MULTIMODAL',
    steps: [
      '[1] : 에이전트 목표 설정 & 컨텍스트 설계',
      '[2] : 멀티모달 생성 & 인터랙티브 코드 제작',
      '[3] : 피지컬·실전 환경 검증 & 아카이빙',
    ],
  },
  {
    label: 'INTENT -> CREATION',
    steps: [
      '[1] : 창작 의도 정의 & 레퍼런스 설계',
      '[2] : AI 에이전트·모델 오케스트레이션',
      '[3] : 큐레이션·검증 및 실전 프로덕션',
    ],
  },
] as const;

const STEP_INTERVAL_MS = 1600;

const PIPELINE_NODES = [
  { id: 0, label: '[1]', cx: 52, cy: 48 },
  { id: 1, label: '[2]', cx: 180, cy: 48 },
  { id: 2, label: '[3]', cx: 308, cy: 48 },
] as const;

export function HeroMotion() {
  const reducedMotion = usePrefersReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (reducedMotion || isHovered) return;
    const timer = window.setInterval(() => {
      setActiveStep((prevStep) => {
        if (prevStep < 2) {
          return prevStep + 1;
        }
        setActiveIdx((prevIdx) => (prevIdx + 1) % WORKFLOW_SCENARIOS.length);
        return 0;
      });
    }, STEP_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isHovered, activeIdx]);

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % WORKFLOW_SCENARIOS.length);
    setActiveStep(0);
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
        className="hero-motion-svg hero-pipeline-svg"
        viewBox="0 0 360 116"
        fill="none"
        aria-hidden="true"
      >
        {/* Base forward tracks: [1] -> [2] -> [3] */}
        <path d="M74 48 H158" className="pipeline-track" />
        <path d="M202 48 H286" className="pipeline-track" />

        {/* Feedback loop track: [3] -> [1] */}
        <path
          d="M308 68 C308 102, 52 102, 52 68"
          className={`pipeline-feedback ${activeStep === 2 ? 'is-active' : ''}`}
        />

        {/* Active signal pulses along connectors */}
        <path
          d="M74 48 H158"
          className={`pipeline-pulse ${activeStep === 0 ? 'is-active' : ''}`}
        />
        <path
          d="M202 48 H286"
          className={`pipeline-pulse ${activeStep === 1 ? 'is-active' : ''}`}
        />

        {/* Nodes [1], [2], [3] */}
        {PIPELINE_NODES.map((node) => {
          const isActive = activeStep === node.id;
          return (
            <g
              key={node.id}
              className={`pipeline-node ${isActive ? 'is-active' : ''}`}
              onClick={() => setActiveStep(node.id)}
            >
              <circle
                cx={node.cx}
                cy={node.cy}
                r={isActive ? 21 : 19}
                className="pipeline-node-ring"
              />
              <circle
                cx={node.cx}
                cy={node.cy}
                r={17}
                className="pipeline-node-circle"
              />
              <text
                x={node.cx}
                y={node.cy + 1}
                textAnchor="middle"
                dominantBaseline="central"
                className="pipeline-node-label"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="hero-motion-code">
        <ul className="hero-motion-steps" aria-label="워크플로 단계">
          {current.steps.map((line, idx) => (
            <li
              key={line}
              className={`hero-motion-line hero-motion-step ${activeStep === idx ? 'is-active' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setActiveStep(idx)}
            >
              {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
