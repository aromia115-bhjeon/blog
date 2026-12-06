import { OPERATOR_PROFILE, PUBLIC_LINKS } from '../data/blogData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import './About.css';

export function About() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const avatarSrc = `${import.meta.env.BASE_URL}${OPERATOR_PROFILE.imagePath}`;

  return (
    <section
      id="profile"
      ref={ref}
      className={`section reveal ${isVisible ? 'is-visible' : ''}`}
      aria-labelledby="about-heading"
    >
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Profile · About Operator</span>
          <h2 id="about-heading" className="section-title">
            운영자 소개 &amp; 철학
          </h2>
        </div>

        <div className="about-layout">
          <div className="about-avatar-wrap">
            <img
              src={avatarSrc}
              alt={OPERATOR_PROFILE.imageAlt}
              className="about-avatar"
              loading="lazy"
            />
          </div>

          <div className="about-content">
            <span className="about-role">{OPERATOR_PROFILE.role}</span>
            <h3 className="about-name">{OPERATOR_PROFILE.name}</h3>
            <p className="about-bio">{OPERATOR_PROFILE.bio}</p>

            <div className="about-keywords" aria-label="핵심 키워드">
              {OPERATOR_PROFILE.keywords.map((kw) => (
                <span key={kw} className="keyword-pill">
                  #{kw}
                </span>
              ))}
            </div>

            <div className="about-actions">
              {PUBLIC_LINKS.map((link, index) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={index === 0 ? 'btn-primary' : 'btn-secondary'}
                >
                  {link.label} ({link.handle}) ↗
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
