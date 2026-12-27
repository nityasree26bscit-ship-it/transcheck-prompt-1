import { ArrowRight, CheckCircle2, Clock, Search, ShieldCheck, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, CHECKLIST_TEMPLATES } from '../data/templates';
import type { CategoryId, ChecklistTemplate } from '../types';
import { CategoryIcon, getCategoryMeta } from '../components/CategoryIcon';

interface BrowseScreenProps {
  initialCategory: CategoryId;
  autoFocusSearch?: boolean;
  onSelectTemplate: (template: ChecklistTemplate) => void;
  onClearAutoFocus?: () => void;
}

export function BrowseScreen({
  initialCategory,
  autoFocusSearch,
  onSelectTemplate,
  onClearAutoFocus,
}: BrowseScreenProps) {
  const [category, setCategory] = useState<CategoryId>(initialCategory);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (autoFocusSearch && inputRef.current) {
      inputRef.current.focus();
      onClearAutoFocus?.();
    }
  }, [autoFocusSearch, onClearAutoFocus]);

  const filtered = CHECKLIST_TEMPLATES.filter((t) => {
    if (category !== 'all' && t.category !== category) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      t.subtitle.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.commonUseCases.some((u) => u.toLowerCase().includes(q)) ||
      t.typicalCertification.toLowerCase().includes(q)
    );
  });

  return (
    <div className="screen-pad">
      <div>
        <h1 className="page-title">Public Document Templates</h1>
        <p className="page-subtitle">
          Pick a document to start a verified translation checklist.
        </p>
      </div>

      {/* Search */}
      <div className="search-box">
        <Search size={18} className="search-icon" />
        <input
          ref={inputRef}
          className="search-input"
          type="search"
          placeholder="Search document type or use case…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search templates"
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            onClick={() => setQuery('')}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Category Filter Chips */}
      <div className="chip-row" role="tablist" aria-label="Filter by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            className={`chip ${category === cat.id ? 'active' : ''}`}
            onClick={() => setCategory(cat.id)}
          >
            {cat.shortLabel}
          </button>
        ))}
      </div>

      {/* Count */}
      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748B' }}>
        {filtered.length} template{filtered.length === 1 ? '' : 's'}
        {category !== 'all' ? ` in ${getCategoryMeta(category).label}` : ''}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Search size={22} />
          </div>
          <h3>No matching templates</h3>
          <p>Try a simpler keyword like “birth”, “visa”, “license”, or “degree”.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="card-stack">
          {filtered.map((template) => {
            const cat = getCategoryMeta(template.category);
            return (
              <button
                key={template.id}
                type="button"
                className="doc-card"
                onClick={() => onSelectTemplate(template)}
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
                    <CategoryIcon category={template.category} size={20} />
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
                      <div>
                        <h3 className="doc-card-title">{template.title}</h3>
                        <p className="doc-card-sub">{template.subtitle}</p>
                      </div>
                      <ArrowRight size={17} color="#94A3B8" style={{ flexShrink: 0, marginTop: 2 }} />
                    </div>
                    <div className="meta-row" style={{ marginTop: 9 }}>
                      <span className="pill brand">
                        <CheckCircle2 size={11} /> {template.items.length} steps
                      </span>
                      <span className="pill neutral">
                        <Clock size={11} /> {template.estimatedTime}
                      </span>
                      <span className="pill success">
                        <ShieldCheck size={11} /> {template.typicalCertification}
                      </span>
                    </div>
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
