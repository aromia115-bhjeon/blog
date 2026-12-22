import type { ReactNode } from 'react';
import { MENU_METADATA } from '../data/blogData';
import type { ActiveMenu } from '../types/blog';
import { SectionToolbar } from './SectionToolbar';

interface ContainerHeaderProps {
  menu: ActiveMenu;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onAddNew?: () => void;
  addLabel?: string;
  children?: ReactNode;
}

export function ContainerHeader({
  menu,
  searchQuery,
  onSearchChange,
  onAddNew,
  addLabel = '+ 새 항목 추가',
  children,
}: ContainerHeaderProps) {
  const meta = MENU_METADATA[menu];

  return (
    <div className="container-header-block">
      <div className="container-header-top">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <span className="section-eyebrow">{meta.eyebrow}</span>
          <h1 className="container-main-title">{meta.title}</h1>
          {meta.description && <p className="section-desc">{meta.description}</p>}
        </div>
      </div>

      {children}

      <SectionToolbar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onAddNew={onAddNew}
        addLabel={addLabel}
        searchAriaLabel={`${meta.title} 항목 검색`}
      />
    </div>
  );
}
