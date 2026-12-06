import { BLOG_IDENTITY, OPERATOR_PROFILE, PUBLIC_LINKS } from '../data/blogData';
import './Footer.css';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="site-footer">
      <div className="container">
        <div className="footer-inner">
          <div className="footer-brand">
            <h2 className="footer-title">{BLOG_IDENTITY.name}</h2>
            <p className="footer-desc">{BLOG_IDENTITY.headline}</p>
          </div>

          <div className="footer-links" aria-label="외부 공개 채널">
            {PUBLIC_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link-card"
              >
                <span className="footer-link-label">{link.label} ↗</span>
                <span className="footer-link-handle">{link.handle}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {year} {BLOG_IDENTITY.name} · Operated by {OPERATOR_PROFILE.name}.
          </span>
          <span>Built with React, TypeScript &amp; Vite</span>
        </div>
      </div>
    </footer>
  );
}
