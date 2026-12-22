import type { ContentItem, ThemeMode } from '../types/blog';
import { TopicChart } from './TopicChart';
import './ContentContainers.css';

interface HomeViewProps {
  theme: ThemeMode;
  contentItems: ContentItem[];
}

export function HomeView({ theme, contentItems }: HomeViewProps) {
  return (
    <section id="top" className="menu-container-section" aria-label="아카이브 및 역량 시각화">
      <div className="container">
        <TopicChart theme={theme} selectedCategoryId={null} items={contentItems} />
      </div>
    </section>
  );
}
