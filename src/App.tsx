import type { User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { AdminView } from './components/AdminView';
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
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  deleteBlogItem,
  fetchBlogItems,
  migrateLocalItemsToSupabase,
  prepareItemMediaForSupabase,
  upsertBlogItem,
} from './services/blogService';
import type { ActiveMenu, ContentCategory, ContentItem, WorkflowStep } from './types/blog';
import { deleteAudioRecord } from './utils/audioStorage';
import {
  addDeletedItemId,
  getNextCategoryStep,
  hydrateContentItems,
  loadDeletedItemIds,
  normalizeContentItems,
  parseStepYearAndSeq,
  removeDeletedItemId,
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

  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);
  const [localAuthenticated, setLocalAuthenticated] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAuthAction | null>(null);
  const [activeContentTarget, setActiveContentTarget] = useState<ContentEditorTarget | null>(null);
  const [activeLegacyTarget, setActiveLegacyTarget] = useState<EditorTarget | null>(null);
  const [isMigrating, setIsMigrating] = useState(false);

  // Only the authenticated owner can enter Admin mode or create/edit/delete cards.
  const canWrite = Boolean(supabaseUser) || localAuthenticated;

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let mounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSupabaseUser(data.session?.user ?? null);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSupabaseUser(session?.user ?? null);
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let mounted = true;

    void fetchBlogItems().then((result) => {
      if (!mounted) return;
      if (result.error) {
        setStorageWarning(result.error);
        return;
      }
      if (result.source === 'supabase' && result.items.length > 0) {
        const deletedIds = loadDeletedItemIds();
        const remoteActive = result.items.filter((item) => !deletedIds.has(item.id));
        setContentItems(normalizeContentItems(remoteActive));
      }
    });

    return () => {
      mounted = false;
    };
  }, [setContentItems]);

  const requestContentAction = (target: ContentEditorTarget) => {
    if (canWrite) {
      setActiveContentTarget(target);
      return;
    }
    setPendingAction({ kind: 'content', target });
    setAuthModalOpen(true);
  };

  const requestPortfolioAction = (target: EditorTarget) => {
    if (canWrite) {
      setActiveLegacyTarget(target);
      return;
    }
    setPendingAction({ kind: 'legacy', target });
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = () => {
    if (!isSupabaseConfigured) {
      setLocalAuthenticated(true);
    }
    setAuthModalOpen(false);
    if (pendingAction?.kind === 'content') {
      setActiveContentTarget(pendingAction.target);
    } else if (pendingAction?.kind === 'legacy') {
      setActiveLegacyTarget(pendingAction.target);
    } else {
      setActiveMenu('Admin');
    }
    setPendingAction(null);
  };

  const handleLogoutAdmin = async () => {
    setLocalAuthenticated(false);
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSupabaseUser(null);
    if (activeMenu === 'Admin') {
      setActiveMenu('Notes');
    }
  };

  const handleMigrateToSupabase = async () => {
    if (!isSupabaseConfigured || !supabaseUser) {
      setAuthModalOpen(true);
      return;
    }
    setIsMigrating(true);
    setStorageWarning(null);
    const result = await migrateLocalItemsToSupabase(contentItems);
    setIsMigrating(false);

    if (result.updatedItems.length > 0) {
      setContentItems(normalizeContentItems(result.updatedItems));
    }

    if (result.error) {
      setStorageWarning(result.error);
      return;
    }

    const parts = [
      `총 ${result.migratedCount}건 동기화 완료`,
      `미디어 Storage 업로드 ${result.uploadedMediaCount}건`,
    ];
    if (result.missingMediaTitles.length > 0) {
      parts.push(`로컬 파일 미발견 건너뜀(${result.missingMediaTitles.join(', ')})`);
    }
    if (result.failedMediaTitles.length > 0) {
      parts.push(`업로드 실패(${result.failedMediaTitles.join(', ')})`);
    }
    setStorageWarning(parts.join(' · '));
  };

  const saveContentItem = async (item: ContentItem, isNew: boolean) => {
    let finalItem = item;
    if (isNew) {
      const assignedStep = getNextCategoryStep(contentItems, item.category);
      const year = parseStepYearAndSeq(assignedStep, item.year).year;
      finalItem = { ...item, step: assignedStep, year };
    }
    removeDeletedItemId(finalItem.id);

    if (isSupabaseConfigured && supabaseUser) {
      const prepared = await prepareItemMediaForSupabase(finalItem);
      finalItem = prepared.item;
      if (prepared.warnings.length > 0) {
        setStorageWarning(prepared.warnings[0]);
      }

      const saved = await upsertBlogItem(finalItem);
      if (!saved.ok && saved.error) {
        setStorageWarning(saved.error);
      }
    }

    setContentItems((prev) => {
      if (isNew) {
        return normalizeContentItems([...prev, finalItem]);
      }
      return normalizeContentItems(
        prev.map((existing) => (existing.id === finalItem.id ? finalItem : existing)),
      );
    });
  };

  const removeContentItem = async (id: string) => {
    addDeletedItemId(id);
    const targetItem = contentItems.find((item) => item.id === id);
    const remaining = contentItems.filter((item) => item.id !== id);
    setContentItems(normalizeContentItems(remaining));
    void deleteAudioRecord(id);

    if (isSupabaseConfigured && supabaseUser) {
      const deleted = await deleteBlogItem(id, targetItem, remaining);
      if (!deleted.ok && deleted.error) {
        setStorageWarning(deleted.error);
      }
    }
  };

  const itemsFor = (cat: ContentCategory) =>
    contentItems.filter((item) => item.category === cat);

  const renderActiveContainer = () => {
    switch (activeMenu) {
      case 'Notes':
        return (
          <NewsView
            items={itemsFor('Notes')}
            onAddNew={canWrite ? () => requestContentAction({ mode: 'add', category: 'Notes' }) : undefined}
            onEditItem={canWrite ? (item) => requestContentAction({ mode: 'edit', item }) : undefined}
          />
        );
      case 'Artworks':
        return (
          <AIArtsView
            items={itemsFor('Artworks')}
            onAddNew={canWrite ? () => requestContentAction({ mode: 'add', category: 'Artworks' }) : undefined}
            onEditItem={canWrite ? (item) => requestContentAction({ mode: 'edit', item }) : undefined}
          />
        );
      case 'Cinema':
        return (
          <CinemaView
            items={itemsFor('Cinema')}
            onAddNew={canWrite ? () => requestContentAction({ mode: 'add', category: 'Cinema' }) : undefined}
            onEditItem={canWrite ? (item) => requestContentAction({ mode: 'edit', item }) : undefined}
          />
        );
      case 'Music':
        return (
          <MusicView
            items={itemsFor('Music')}
            onAddNew={canWrite ? () => requestContentAction({ mode: 'add', category: 'Music' }) : undefined}
            onEditItem={canWrite ? (item) => requestContentAction({ mode: 'edit', item }) : undefined}
          />
        );
      case 'App Lab':
        return (
          <AIPlayView
            items={itemsFor('App Lab')}
            onAddNew={canWrite ? () => requestContentAction({ mode: 'add', category: 'App Lab' }) : undefined}
            onEditItem={canWrite ? (item) => requestContentAction({ mode: 'edit', item }) : undefined}
          />
        );
      case 'Profile':
        return (
          <ProfileView
            theme={theme}
            portfolioSteps={portfolioSteps}
            contentItems={contentItems}
            onAddPortfolio={canWrite ? () => requestPortfolioAction({ section: 'portfolio', mode: 'add' }) : undefined}
            onEditPortfolio={
              canWrite ? (item) => requestPortfolioAction({ section: 'portfolio', mode: 'edit', item }) : undefined
            }
          />
        );
      case 'Contact':
        return <ContactView />;
      case 'Admin':
        return (
          <AdminView
            isAuthenticated={canWrite}
            adminEmail={supabaseUser?.email ?? (localAuthenticated ? 'aromia115@gmail.com' : null)}
            items={contentItems}
            nextStepForCategory={(cat) => getNextCategoryStep(contentItems, cat)}
            onOpenLogin={() => setAuthModalOpen(true)}
            onCreateItem={(item) => saveContentItem(item, true)}
            onEditItem={(item) => requestContentAction({ mode: 'edit', item })}
            onDeleteItem={(id) => removeContentItem(id)}
            onNavigateCategory={(cat) => {
              setActiveMenu(cat);
              const mainEl = document.getElementById('main-content');
              if (mainEl) mainEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            isSupabaseConnected={isSupabaseConfigured}
            isMigrating={isMigrating}
            onMigrateToSupabase={() => void handleMigrateToSupabase()}
          />
        );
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
        isAuthenticated={canWrite}
        onOpenAdminLogin={() => setAuthModalOpen(true)}
        onLogoutAdmin={() => void handleLogoutAdmin()}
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

      <Footer
        canWrite={canWrite}
        isSupabaseConnected={isSupabaseConfigured}
        adminEmail={supabaseUser?.email ?? (localAuthenticated ? 'aromia115@gmail.com' : null)}
        isMigrating={isMigrating}
        onOpenAdminLogin={() => setAuthModalOpen(true)}
        onLogoutAdmin={() => void handleLogoutAdmin()}
        onMigrateToSupabase={() => void handleMigrateToSupabase()}
      />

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
        onSave={saveContentItem}
        onDelete={removeContentItem}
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
