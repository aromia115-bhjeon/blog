export interface HighlightItem {
  title: string;
  description: string;
}

interface HighlightGridProps {
  items: HighlightItem[];
  ariaLabel: string;
}

export function HighlightGrid({ items, ariaLabel }: HighlightGridProps) {
  return (
    <div className="news-highlights-grid" aria-label={ariaLabel}>
      {items.map((item) => (
        <div key={item.title} className="news-highlight-block">
          <h3 className="news-highlight-title">{item.title}</h3>
          <p className="news-highlight-desc">{item.description}</p>
        </div>
      ))}
    </div>
  );
}
