import { useState } from 'react';
import { AIArtsView } from './components/AIArtsView';
import { AIPlayView } from './components/AIPlayView';
import { AuthModal } from './components/AuthModal';
import { CardEditorModal, type EditorTarget } from './components/CardEditorModal';
import { CinemaView } from './components/CinemaView';
import { ContactView } from './components/ContactView';
import { ContentItemModal, type ContentEditorTarget } from './components/ContentItemModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MusicView } from './components/MusicView';
import { NewsView } from './components/NewsView';
import { ProfileView } from './components/ProfileView';
import { INITIAL_CONTENT_ITEMS, WORKFLOW_STEPS } from './data/blogData';
import { usePersistedState } from './hooks/usePersistedState';
import { useTheme } from './hooks/useTheme';
import type { ActiveMenu, ContentCategory, ContentItem, WorkflowStep } from './types/blog';
import { deleteAudioRecord } from './utils/audioStorage';
import {
  getNextCategoryStep,
  hydrateContentItems,
  normalizeContentItems,
  parseStepYearAndSeq,
} from './utils/contentHelpers';
import { getNextPortfolioStep, normalizePortfolioSteps } from './utils/portfolioStep';

type PendingAuthAction =
  | { kind: 'content'; target: ContentEditorTarget }
  | { kind: 'legacy'; target: EditorTarget };

export function App() {
  const { theme, toggleTheme } = useTheme();
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>('Notes');
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const [contentItems, setContentItems] = usePersistedState<ContentItem[]>(
    'bhjeon-content-items',
    INITIAL_CONTENT_ITEMS,
    (items) => hydrateContentItems(items, INITIAL_CONTENT_ITEMS),
    setStorageWarning,
  );

  const [portfolioSteps, setPortfolioSteps] = usePersistedState<WorkflowStep[]>(
    'bhjeon-portfolio',
    WORKFLOW_STEPS,
    normalizePortfolioSteps,
  );

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAuthAction | null>(null);
  const [activeContentTarget, setActiveContentTarget] = useState<ContentEditorTarget | null>(null);
  const [activeLegacyTarget, setActiveLegacyTarget] = useState<EditorTarget | null>(null);

  const requestContentAction = (target: ContentEditorTarget) => {
    if (isAuthenticated) {
      setActiveContentTarget(target);
      return;
    }
    setPendingAction({ kind: 'content', target });
    setAuthModalOpen(true);
  };

  const requestPortfolioAction = (target: EditorTarget) => {
    if (isAuthenticated) {
      setActiveLegacyTarget(target);
      return;
    }
    setPendingAction({ kind: 'legacy', target });
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
    setAuthModalOpen(false);
    if (pendingAction?.kind === 'content') {
      setActiveContentTarget(pendingAction.target);
    } else if (pendingAction?.kind === 'legacy') {
      setActiveLegacyTarget(pendingAction.target);
    }
    setPendingAction(null);
  };

  const itemsFor = (cat: ContentCategory) =>
    contentItems.filter((item) => item.category === cat);

  const renderActiveContainer = () => {
    switch (activeMenu) {
      case 'Notes':
        return (
          <NewsView
            items={itemsFor('Notes')}
            onAddNew={() => requestContentAction({ mode: 'add', category: 'Notes' })}
            onEditItem={(item) => requestContentAction({ mode: 'edit', item })}
          />
        );
      case 'Artworks':
        return (
          <AIArtsView
            items={itemsFor('Artworks')}
            onAddNew={() => requestContentAction({ mode: 'add', category: 'Artworks' })}
            onEditItem={(item) => requestContentAction({ mode: 'edit', item })}
          />
        );
      case 'Cinema':
        return (
          <CinemaView
            items={itemsFor('Cinema')}
            onAddNew={() => requestContentAction({ mode: 'add', category: 'Cinema' })}
            onEditItem={(item) => requestContentAction({ mode: 'edit', item })}
          />
        );
      case 'Music':
        return (
          <MusicView
            items={itemsFor('Music')}
            onAddNew={() => requestContentAction({ mode: 'add', category: 'Music' })}
            onEditItem={(item) => requestContentAction({ mode: 'edit', item })}
          />
        );
      case 'App Lab':
        return (
          <AIPlayView
            items={itemsFor('App Lab')}
            onAddNew={() => requestContentAction({ mode: 'add', category: 'App Lab' })}
            onEditItem={(item) => requestContentAction({ mode: 'edit', item })}
          />
        );
      case 'Profile':
        return (
          <ProfileView
            theme={theme}
            portfolioSteps={portfolioSteps}
            onAddPortfolio={() => requestPortfolioAction({ section: 'portfolio', mode: 'add' })}
            onEditPortfolio={(item) =>
              requestPortfolioAction({ section: 'portfolio', mode: 'edit', item })
            }
          />
        );
      case 'Contact':
        return <ContactView />;
    }
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        본문으로 건너뛰기
      </a>

      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        activeMenu={activeMenu}
        onSelectMenu={setActiveMenu}
      />

      <Hero
        onNavigateMenu={(menu) => {
          setActiveMenu(menu);
          const mainEl = document.getElementById('main-content');
          if (mainEl) mainEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />

      <main id="main-content" tabIndex={-1}>
        {storageWarning && (
          <div className="container" style={{ paddingTop: 16 }}>
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(220, 38, 38, 0.1)',
                border: '1px solid rgba(220, 38, 38, 0.35)',
                color: '#ef4444',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              <span>{storageWarning}</span>
              <button
                type="button"
                className="card-edit-btn"
                onClick={() => setStorageWarning(null)}
              >
                닫기
              </button>
            </div>
          </div>
        )}
        {renderActiveContainer()}
      </main>

      <Footer />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingAction(null);
        }}
        onSuccess={handleAuthSuccess}
      />

      <ContentItemModal
        target={activeContentTarget}
        nextStepForCategory={(cat) => getNextCategoryStep(contentItems, cat)}
        onClose={() => setActiveContentTarget(null)}
        onSave={(item, isNew) =>
          setContentItems((prev) => {
            if (isNew) {
              const assignedStep = getNextCategoryStep(prev, item.category);
              const year = parseStepYearAndSeq(assignedStep, item.year).year;
              return normalizeContentItems([...prev, { ...item, step: assignedStep, year }]);
            }
            return normalizeContentItems(
              prev.map((existing) => (existing.id === item.id ? item : existing)),
            );
          })
        }
        onDelete={(id) => {
          void deleteAudioRecord(id);
          setContentItems((prev) => normalizeContentItems(prev.filter((item) => item.id !== id)));
        }}
      />

      <CardEditorModal
        target={activeLegacyTarget}
        nextPortfolioStep={getNextPortfolioStep(portfolioSteps)}
        onClose={() => setActiveLegacyTarget(null)}
        onSaveAppTool={() => {}}
        onDeleteAppTool={() => {}}
        onSavePortfolio={(item, isNew, originalStep) =>
          setPortfolioSteps((prev) =>
            normalizePortfolioSteps(
              isNew
                ? [...prev, item]
                : prev.map((s) =>
                    (s.id && item.id ? s.id === item.id : s.step === (originalStep ?? item.step))
                      ? item
                      : s,
                  ),
            ),
          )
        }
        onDeletePortfolio={(step) =>
          setPortfolioSteps((prev) =>
            normalizePortfolioSteps(prev.filter((s) => s.step !== step)),
          )
        }
        onSaveBlog={() => {}}
        onDeleteBlog={() => {}}
        onSaveRecentWork={() => {}}
        onDeleteRecentWork={() => {}}
      />
    </>
  );
}

export default App;
