import { ARCHIVE_CATEGORIES } from '../data/blogData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import type { BlogPostCard, ContentCategory, CoreTrack, ThemeMode } from '../types/blog';
import { TopicChart } from './TopicChart';
import './Categories.css';

interface CategoriesProps {
  theme: ThemeMode;
  tracks: CoreTrack[];
  blogPosts: BlogPostCard[];
  selectedCategory: ContentCategory | null;
  onSelectCategory: (category: ContentCategory | null) => void;
  onAddAppTool: () => void;
  onEditAppTool: (track: CoreTrack) => void;
  onAddBlog: () => void;
  onEditBlog: (post: BlogPostCard) => void;
}

export function Categories({
  theme,
  tracks,
  blogPosts,
  selectedCategory,
  onSelectCategory,
  onAddAppTool,
  onEditAppTool,
  onAddBlog,
  onEditBlog,
}: CategoriesProps) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  const activeCategoryMeta =
    ARCHIVE_CATEGORIES.find((c) => c.label === selectedCategory) ?? null;

  const filteredTracks = selectedCategory
    ? tracks.filter((track) => track.mappedCategories.includes(selectedCategory))
    : tracks;

  const filteredBlogPosts = selectedCategory
    ? blogPosts.filter((post) => post.category === selectedCategory)
    : blogPosts;

  return (
    <section
      id="categories"
      ref={ref}
      className={`section reveal ${isVisible ? 'is-visible' : ''}`}
      aria-labelledby="categories-heading"
    >
      <div className="container">
        <div className="section-header-row">
          <div className="section-header">
            <span className="section-eyebrow">5 Content Categories · App Lab</span>
            <h2 id="categories-heading" className="section-title">
              콘텐츠 카테고리 및 App Lab
            </h2>
            <p className="section-desc">
              Notes, Artworks, Cinema, Music, App Lab 5대 카테고리를 중심으로 AI 실험과
              9x9 AI 바둑(App Lab) 등 웹앱 프로젝트를 정리합니다.
            </p>
          </div>
          <div className="section-actions">
            <button type="button" className="btn-secondary" onClick={onAddAppTool}>
              + App Lab 카드 추가
            </button>
          </div>
        </div>

        <div className="categories-layout">
          <div>
            <div className="tracks-grid">
              {filteredTracks.map((track) => (
                <article key={track.id} className="track-card">
                  <div className="blog-card-top">
                    <h3 className="track-title">{track.title}</h3>
                    <button
                      type="button"
                      className="card-edit-btn"
                      onClick={() => onEditAppTool(track)}
                      aria-label={`${track.title} 카드 수정`}
                    >
                      수정
                    </button>
                  </div>
                  <p className="track-desc">{track.description}</p>
                  <div className="track-tags">
                    {track.mappedCategories.map((tag) => (
                      <span key={tag} className="track-tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="archive-filter-box">
              <h3 className="archive-filter-title">5대 콘텐츠 카테고리 필터</h3>
              <div className="chip-list" role="group" aria-label="블로그 카테고리 선택">
                <button
                  type="button"
                  className={`category-chip ${selectedCategory === null ? 'is-selected' : ''}`}
                  aria-pressed={selectedCategory === null}
                  onClick={() => onSelectCategory(null)}
                >
                  전체 보기
                </button>
                {ARCHIVE_CATEGORIES.map((category) => {
                  const label = category.label as ContentCategory;
                  const isSelected = selectedCategory === label;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      className={`category-chip ${isSelected ? 'is-selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => onSelectCategory(isSelected ? null : label)}
                    >
                      {category.label}
                    </button>
                  );
                })}
              </div>
              <p className="selected-category-info">
                {activeCategoryMeta
                  ? `[${activeCategoryMeta.label}] ${activeCategoryMeta.description}`
                  : '카테고리를 선택하면 우측 차트와 카드 목록이 해당 주제로 필터링됩니다.'}
              </p>
            </div>
          </div>

          <TopicChart theme={theme} selectedCategoryId={activeCategoryMeta?.id ?? null} />
        </div>

        <div id="blog" className="blog-cards-section" aria-labelledby="blog-cards-heading">
          <div className="section-header-row">
            <div className="section-header">
              <span className="section-eyebrow">Blog · Archive Cards</span>
              <h3 id="blog-cards-heading" className="section-title">
                블로그 아카이브{selectedCategory ? ` (${selectedCategory})` : ''}
              </h3>
            </div>
            <div className="section-actions">
              <button type="button" className="btn-secondary" onClick={onAddBlog}>
                + Blog 카드 추가
              </button>
            </div>
          </div>

          <div className="blog-cards-grid">
            {filteredBlogPosts.map((post) => (
              <article key={post.id} className="blog-card">
                <div className="blog-card-top">
                  <span className="post-category">{post.category}</span>
                  <button
                    type="button"
                    className="card-edit-btn"
                    onClick={() => onEditBlog(post)}
                    aria-label={`${post.title} 블로그 카드 수정`}
                  >
                    수정
                  </button>
                </div>
                <h4 className="blog-card-title">{post.title}</h4>
                <p className="blog-card-summary">{post.summary}</p>
                <time className="blog-card-date">{post.publishedAt}</time>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
