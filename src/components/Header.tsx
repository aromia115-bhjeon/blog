import { useEffect, useState } from 'react';
import { BLOG_IDENTITY, NAV_ITEMS } from '../data/blogData';
import type { ActiveMenu, ThemeMode } from '../types/blog';
import './Header.css';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  activeMenu: ActiveMenu;
  onSelectMenu: (menu: ActiveMenu) => void;
}

export function Header({
  theme,
  onToggleTheme,
  activeMenu,
  onSelectMenu,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const handleMenuClick = (menu: ActiveMenu) => {
    onSelectMenu(menu);
    setMenuOpen(false);
    const mainEl = document.getElementById('main-content');
    if (mainEl) {
      mainEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          href="#top"
          className="brand-link"
          aria-label={`${BLOG_IDENTITY.name} 홈으로 이동`}
          onClick={(e) => {
            e.preventDefault();
            onSelectMenu('Notes');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            BH
          </span>
          <span>{BLOG_IDENTITY.name}</span>
        </a>

        <nav className="desktop-nav" aria-label="주 메뉴">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={`nav-link ${activeMenu === item.label ? 'is-active' : ''}`}
              aria-current={activeMenu === item.label ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                handleMenuClick(item.label);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'}
            aria-pressed={theme === 'dark'}
          >
            <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
            <span>{theme === 'light' ? '다크' : '라이트'}</span>
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? '모바일 메뉴 닫기' : '모바일 메뉴 열기'}
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-navigation" className="mobile-drawer" aria-label="모바일 주 메뉴">
          <ul className="mobile-nav-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className="mobile-nav-link"
                  aria-current={activeMenu === item.label ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleMenuClick(item.label);
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
