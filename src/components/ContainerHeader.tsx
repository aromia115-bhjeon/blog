import type { ReactNode } from 'react';
import { MENU_METADATA } from '../data/blogData';
import type { ActiveMenu } from '../types/blog';

interface ContainerHeaderProps {
  menu: ActiveMenu;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onAddNew?: () => void;
  addLabel?: string;
  children?: ReactNode;
}

export function ContainerHeader({
  menu,
  searchQuery,
  onSearchChange,
  onAddNew,
  addLabel = '+ 새 항목 추가',
  children,
}: ContainerHeaderProps) {
  const meta = MENU_METADATA[menu];

  return (
    <div className="container-header-block">
      <div className="container-header-top">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <span className="section-eyebrow">{meta.eyebrow}</span>
          <h1 className="container-main-title">{meta.title}</h1>
          {meta.description && <p className="section-desc">{meta.description}</p>}
        </div>

        {onAddNew && (
          <div className="section-actions">
            <button type="button" className="btn-primary" onClick={onAddNew}>
              {addLabel}
            </button>
          </div>
        )}
      </div>

      {children}

      {onSearchChange && (
        <div className="filter-search-bar">
          <div className="search-input-wrap">
            <svg
              className="search-input-icon"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="9" cy="9" r="6" />
              <path d="M13.5 13.5L17 17" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              className="search-input"
              value={searchQuery ?? ''}
              onChange={(e) => onSearchChange(e.target.value)}
              onCompositionEnd={(e) => onSearchChange(e.currentTarget.value)}
              placeholder="제목, 내용, 태그 검색..."
              aria-label={`${meta.title} 항목 검색`}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => onSearchChange('')}
                aria-label="검색어 지우기"
              >
                ×
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
