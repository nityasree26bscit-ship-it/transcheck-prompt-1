import { CheckCircle2, Clock, FileText, Plus, Search, X } from 'lucide-react';
import { useState } from 'react';
import type { UserChecklist } from '../types';
import { formatRelativeDate, getChecklistStats } from '../utils/checklist';
import { CategoryIcon, getCategoryMeta } from '../components/CategoryIcon';

type StatusFilter = 'all' | 'active' | 'done';

interface MyDocsScreenProps {
  checklists: UserChecklist[];
  onOpenChecklist: (id: string) => void;
  onCreateCustom: () => void;
  onBrowseTemplates: () => void;
}

export function MyDocsScreen({
  checklists,
  onOpenChecklist,
  onCreateCustom,
  onBrowseTemplates,
}: MyDocsScreenProps) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');

  const counts = {
    all: checklists.length,
    active: checklists.filter((c) => !getChecklistStats(c).isCompleted).length,
    done: checklists.filter((c) => getChecklistStats(c).isCompleted).length,
  };

  const filtered = [...checklists]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .filter((doc) => {
      const stats = getChecklistStats(doc);
      if (filter === 'active' && stats.isCompleted) return false;
      if (filter === 'done' && !stats.isCompleted) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.sourceLang.toLowerCase().includes(q) ||
        doc.targetLang.toLowerCase().includes(q) ||
        doc.authority.toLowerCase().includes(q)
      );
    });

  return (
    <div className="screen-pad">
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div>
          <h1 className="page-title">My Documents</h1>
          <p className="page-subtitle">Saved checklists stored privately on this device.</p>
        </div>
        <button
          type="button"
          className="icon-btn primary"
          onClick={onCreateCustom}
          aria-label="Create custom checklist"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* Status Filter Chips */}
      <div className="chip-row" role="tablist" aria-label="Filter by status">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          className={`chip ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({counts.all})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'active'}
          className={`chip ${filter === 'active' ? 'active' : ''}`}
          onClick={() => setFilter('active')}
        >
          In Progress ({counts.active})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'done'}
          className={`chip ${filter === 'done' ? 'active' : ''}`}
          onClick={() => setFilter('done')}
        >
          Completed ({counts.done})
        </button>
      </div>

      {checklists.length > 0 && (
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            className="search-input"
            type="search"
            placeholder="Filter by title, language, or office…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter my documents"
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {checklists.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <FileText size={24} />
          </div>
          <h3>No checklists yet</h3>
          <p>Start from a public document template or create your own custom checklist.</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={onBrowseTemplates}>
              Browse Templates
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onCreateCustom}>
              <Plus size={15} /> Custom
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <CheckCircle2 size={22} />
          </div>
          <h3>Nothing in this view</h3>
          <p>Try switching status tabs or clearing your search filter.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
          >
            Show all checklists
          </button>
        </div>
      ) : (
        <div className="card-stack">
          {filtered.map((doc) => {
            const cat = getCategoryMeta(doc.category);
            const stats = getChecklistStats(doc);
            return (
              <button
                key={doc.id}
                type="button"
                className="doc-card"
                onClick={() => onOpenChecklist(doc.id)}
              >
                <div className="doc-card-row">
                  <div
                    className="cat-icon-wrap"
                    style={{
                      background: cat.accentBg,
                      color: cat.accentText,
                      flexShrink: 0,
                    }}
                  >
                    <CategoryIcon category={doc.category} size={20} />
                  </div>
                  <div className="doc-card-body">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <h3 className="doc-card-title">{doc.title}</h3>
                      {stats.isCompleted ? (
                        <span className="pill success">
                          <CheckCircle2 size={11} /> Ready
                        </span>
                      ) : stats.requiredReady ? (
                        <span className="pill warning">Core Ready</span>
                      ) : (
                        <span className="pill brand">{stats.percent}%</span>
                      )}
                    </div>
                    <p className="doc-card-sub">
                      {doc.sourceLang} → {doc.targetLang}
                      {doc.authority ? ` · ${doc.authority}` : ''}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="progress-label-row">
                    <span>
                      {stats.done}/{stats.total} checks · {stats.requiredDone}/{stats.requiredTotal}{' '}
                      required
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <Clock size={11} /> {formatRelativeDate(doc.updatedAt)}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${stats.isCompleted ? 'done' : ''}`}
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
