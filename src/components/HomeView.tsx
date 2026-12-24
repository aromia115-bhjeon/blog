import type { ActiveMenu, ContentItem, ThemeMode } from '../types/blog';
import { Hero } from './Hero';
import { TopicChart } from './TopicChart';
import './ContentContainers.css';

interface HomeViewProps {
  theme: ThemeMode;
  contentItems: ContentItem[];
  onNavigateMenu: (menu: ActiveMenu) => void;
}

export function HomeView({
  theme,
  contentItems,
  onNavigateMenu,
}: HomeViewProps) {
  return (
    <div className="home-view-root">
      <Hero onNavigateMenu={onNavigateMenu} />

      <section
        className="menu-container-section home-analytics-section"
        aria-label="아카이브 및 역량 시각화"
      >
        <div className="container">
          <TopicChart
            theme={theme}
            selectedCategoryId={null}
            items={contentItems}
            onSelectMenu={onNavigateMenu}
          />
        </div>
      </section>
    </div>
  );
}
