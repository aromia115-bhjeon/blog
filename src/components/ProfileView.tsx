import { OPERATOR_PROFILE, PUBLIC_LINKS } from '../data/blogData';
import type { ContentItem, ThemeMode, WorkflowStep } from '../types/blog';
import { ContainerHeader } from './ContainerHeader';
import { TopicChart } from './TopicChart';
import { Workflow } from './Workflow';
import './ContentContainers.css';

interface ProfileViewProps {
  theme: ThemeMode;
  portfolioSteps: WorkflowStep[];
  contentItems: ContentItem[];
  onAddPortfolio?: () => void;
  onEditPortfolio?: (step: WorkflowStep) => void;
}

const INLINE_AVATAR_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="%231e293b"/><text x="60" y="68" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="700" fill="%2394a3b8">BH</text></svg>';

export function ProfileView({
  theme,
  portfolioSteps,
  contentItems,
  onAddPortfolio,
  onEditPortfolio,
}: ProfileViewProps) {
  const avatarSrc = `${import.meta.env.BASE_URL}${OPERATOR_PROFILE.imagePath}`;

  return (
    <section id="profile" className="menu-container-section">
      <div className="container">
        <ContainerHeader menu="Profile" />

        <div className="profile-dashboard-grid">
          <aside className="profile-sidebar-card" aria-label="운영자 프로필 카드">
            <div className="about-avatar-wrap" style={{ width: '100%', height: 'auto', aspectRatio: '1 / 1' }}>
              <img
                src={avatarSrc}
                alt={OPERATOR_PROFILE.imageAlt}
                className="about-avatar"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackApplied) return;
                  img.dataset.fallbackApplied = 'true';
                  img.src = INLINE_AVATAR_FALLBACK;
                }}
              />
            </div>

            <div>
              <span className="about-role">{OPERATOR_PROFILE.role}</span>
              <h2 className="about-name" style={{ marginTop: 4 }}>
                {OPERATOR_PROFILE.name}
              </h2>
            </div>

            <div className="about-keywords">
              {OPERATOR_PROFILE.keywords.map((kw) => (
                <span key={kw} className="keyword-pill">
                  #{kw}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {PUBLIC_LINKS.map((link, idx) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={idx === 0 ? 'btn-primary' : 'btn-secondary'}
                >
                  {link.label} ({link.handle}) ↗
                </a>
              ))}
            </div>
          </aside>

          <div className="profile-dashboard-main">
            <article className="profile-philosophy-card">
              <span className="section-eyebrow">Bio &amp; Convergence Philosophy</span>
              <h3 style={{ margin: '6px 0 12px', fontSize: '1.35rem' }}>
                약력 및 AI · 웹 융합 철학
              </h3>
              <p className="about-bio preline-text">{OPERATOR_PROFILE.bio}</p>
            </article>

            <TopicChart theme={theme} selectedCategoryId={null} items={contentItems} />
          </div>
        </div>
      </div>

      <Workflow
        steps={portfolioSteps}
        onAddClick={onAddPortfolio}
        onEditClick={onEditPortfolio}
      />
    </section>
  );
}
