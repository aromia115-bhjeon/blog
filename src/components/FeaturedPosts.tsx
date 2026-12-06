import { useScrollReveal } from '../hooks/useScrollReveal';
import type { FeaturedPost } from '../types/blog';
import './FeaturedPosts.css';

interface FeaturedPostsProps {
  posts: FeaturedPost[];
  onAddClick: () => void;
  onEditClick: (post: FeaturedPost) => void;
}

export function FeaturedPosts({ posts, onAddClick, onEditClick }: FeaturedPostsProps) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id="recent-works"
      ref={ref}
      className={`section reveal ${isVisible ? 'is-visible' : ''}`}
      aria-labelledby="featured-heading"
    >
      <div className="container">
        <div className="section-header-row">
          <div className="section-header">
            <span className="section-eyebrow">Recent Works · Featured Posts</span>
            <h2 id="featured-heading" className="section-title">
              대표 글 및 최신 프로젝트
            </h2>
            <p className="section-desc">
              일반 웹앱, 일상 업무 자동화, AI 미디어 앱까지 실무에 바로 연결되는 실험과 결과물을
              정리합니다.
            </p>
          </div>
          <div className="section-actions">
            <button type="button" className="btn-secondary" onClick={onAddClick}>
              + 카드 추가
            </button>
          </div>
        </div>

        <div className="featured-grid">
          {posts.map((post) => (
            <article key={post.id} className="post-card">
              <div className="post-thumb" role="img" aria-label={`${post.title} 대표 썸네일 자리`}>
                <span className="post-thumb-tag">{post.accentTag}</span>
                <span className="post-thumb-title">{post.thumbnailLabel}</span>
              </div>

              <div className="post-body">
                <div className="post-meta-row">
                  <span className="post-category">{post.category}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="post-status">{post.status}</span>
                    <button
                      type="button"
                      className="card-edit-btn"
                      onClick={() => onEditClick(post)}
                      aria-label={`${post.title} 카드 수정`}
                    >
                      수정
                    </button>
                  </div>
                </div>

                <h3 className="post-title">{post.title}</h3>
                <p className="post-summary">{post.summary}</p>

                <div className="post-footer">
                  <time>{post.publishedAt}</time>
                  {post.link ? (
                    <a
                      href={post.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="post-link"
                    >
                      자세히 보기 ↗
                    </a>
                  ) : (
                    <span className="post-link-pending">링크 연결 예정</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
