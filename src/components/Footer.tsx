import { BLOG_IDENTITY, OPERATOR_PROFILE, PUBLIC_LINKS } from '../data/blogData';
import './Footer.css';

interface FooterProps {
  canWrite?: boolean;
  isSupabaseConnected?: boolean;
  adminEmail?: string | null;
  isMigrating?: boolean;
  onOpenAdminLogin?: () => void;
  onLogoutAdmin?: () => void;
  onMigrateToSupabase?: () => void;
}

export function Footer({
  canWrite = false,
  isSupabaseConnected = false,
  adminEmail,
  isMigrating = false,
  onOpenAdminLogin,
  onLogoutAdmin,
  onMigrateToSupabase,
}: FooterProps) {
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

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {adminEmail ? (
              <>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  관리자 로그인됨 ({adminEmail})
                </span>
                {isSupabaseConnected && onMigrateToSupabase && (
                  <button
                    type="button"
                    className="card-edit-btn"
                    onClick={onMigrateToSupabase}
                    disabled={isMigrating}
                  >
                    {isMigrating ? '동기화 중...' : '로컬 → Supabase 동기화'}
                  </button>
                )}
                {onLogoutAdmin && (
                  <button type="button" className="card-edit-btn" onClick={onLogoutAdmin}>
                    로그아웃
                  </button>
                )}
              </>
            ) : (
              onOpenAdminLogin && (
                <button type="button" className="card-edit-btn" onClick={onOpenAdminLogin}>
                  {canWrite ? '관리자 계정 연결' : '관리자 로그인'}
                </button>
              )
            )}
            <span>Built with React, TypeScript &amp; Vite</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
