import { BookOpen, CheckSquare, FileText, Home } from 'lucide-react';
import type { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  activeDocsCount: number;
  onSelect: (tab: NavTab) => void;
}

export function BottomNav({ activeTab, activeDocsCount, onSelect }: BottomNavProps) {
  const items: { id: NavTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'browse', label: 'Checklists', icon: CheckSquare },
    {
      id: 'mydocs',
      label: 'My Docs',
      icon: FileText,
      badge: activeDocsCount > 0 ? activeDocsCount : undefined,
    },
    { id: 'guide', label: 'Guide', icon: BookOpen },
  ];

  return (
    <nav className="bottom-nav no-print" aria-label="Main navigation">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => onSelect(item.id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="nav-item-icon">
              <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
            </span>
            {item.badge !== undefined && !isActive && (
              <span className="nav-badge" aria-label={`${item.badge} active checklists`}>
                {item.badge > 9 ? '9+' : item.badge}
              </span>
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
