interface EmptyFilterStateProps {
  onReset: () => void;
}

export function EmptyFilterState({ onReset }: EmptyFilterStateProps) {
  return (
    <div className="empty-filter-state" role="status">
      <p className="empty-filter-message">일치하는 글이 없습니다.</p>
      <button type="button" className="btn-secondary" onClick={onReset}>
        검색 초기화
      </button>
    </div>
  );
}
