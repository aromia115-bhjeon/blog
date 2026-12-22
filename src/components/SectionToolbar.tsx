interface SectionToolbarProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onAddNew?: () => void;
  addLabel?: string;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
}

export function SectionToolbar({
  searchQuery,
  onSearchChange,
  onAddNew,
  addLabel = '+ 새 항목 추가',
  searchPlaceholder = '제목, 내용, 태그 검색...',
  searchAriaLabel = '항목 검색',
}: SectionToolbarProps) {
  if (!onAddNew && !onSearchChange) {
    return null;
  }

  return (
    <div className="section-toolbar">
      {onAddNew && (
        <div className="section-toolbar-actions">
          <button
            type="button"
            className="btn-primary section-toolbar-add-btn"
            onClick={onAddNew}
          >
            {addLabel}
          </button>
        </div>
      )}

      {onSearchChange && (
        <div className="section-toolbar-search">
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
              placeholder={searchPlaceholder}
              aria-label={searchAriaLabel}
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
