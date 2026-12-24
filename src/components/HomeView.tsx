import type { ActiveMenu, ContentItem, ThemeMode } from '../types/blog';
import { HddUsageChart } from './HddUsageChart';
import { Hero } from './Hero';
import { TopicChart } from './TopicChart';
import './ContentContainers.css';

interface HomeViewProps {
  theme: ThemeMode;
  contentItems: ContentItem[];
  canWrite?: boolean;
  onNavigateMenu: (menu: ActiveMenu) => void;
}

export function HomeView({
  theme,
  contentItems,
  canWrite = false,
  onNavigateMenu,
}: HomeViewProps) {
  return (
    <>
      <Hero onNavigateMenu={onNavigateMenu} />

      <section className="menu-container-section" aria-label="아카이브 및 역량 시각화">
        <div className="container">
          <TopicChart
            theme={theme}
            selectedCategoryId={null}
            items={contentItems}
            onSelectMenu={onNavigateMenu}
          />

          <HddUsageChart theme={theme} canWrite={canWrite} />
        </div>
      </section>
    </>
  );
}
