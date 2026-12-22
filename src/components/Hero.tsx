import { BLOG_IDENTITY } from '../data/blogData';
import type { ActiveMenu } from '../types/blog';
import { HeroMotion } from './HeroMotion';
import './Hero.css';

interface HeroProps {
  onNavigateMenu?: (menu: ActiveMenu) => void;
}

export function Hero({ onNavigateMenu }: HeroProps) {
  return (
    <section id="top" className="hero-section" aria-labelledby="hero-heading">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-badges" aria-label="블로그 핵심 키워드">
            {BLOG_IDENTITY.keywords.map((keyword) => (
              <span key={keyword} className="hero-badge">
                {keyword}
              </span>
            ))}
          </div>

          <h1 id="hero-heading" className="hero-title">
            {'상상을 코드와 미디어로 구현하는 곳,\n차세대 '}
            <span className="hero-title-highlight">AI 창작</span>
            {'과 '}
            <span className="hero-title-highlight">기술</span>
            {'의 기록'}
          </h1>

          <p className="hero-subtitle">{BLOG_IDENTITY.subHeadline}</p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigateMenu?.('App Lab')}
            >
              {BLOG_IDENTITY.primaryCtaLabel} (App Lab) →
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigateMenu?.('Profile')}
            >
              운영자 소개 보기
            </button>
          </div>
        </div>

        <HeroMotion />
      </div>
    </section>
  );
}
