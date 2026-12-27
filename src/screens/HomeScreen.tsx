import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Plus,
  Search,
} from 'lucide-react';
import { CATEGORIES, CHECKLIST_TEMPLATES } from '../data/templates';
import type { CategoryId, ChecklistTemplate, UserChecklist } from '../types';
import { formatRelativeDate, getChecklistStats } from '../utils/checklist';
import { CategoryIcon, getCategoryMeta } from '../components/CategoryIcon';
import { ProgressRing } from '../components/ProgressRing';

interface HomeScreenProps {
  checklists: UserChecklist[];
  onOpenChecklist: (id: string) => void;
  onSelectTemplate: (template: ChecklistTemplate) => void;
  onExploreCategory: (category: CategoryId) => void;
  onOpenSearch: () => void;
  onCreateCustom: () => void;
  onGoMyDocs: () => void;
}

export function HomeScreen({
  checklists,
  onOpenChecklist,
  onSelectTemplate,
  onExploreCategory,
  onOpenSearch,
  onCreateCustom,
  onGoMyDocs,
}: HomeScreenProps) {
  const totalItems = checklists.reduce((acc, c) => acc + c.items.length, 0);
  const doneItems = checklists.reduce(
    (acc, c) => acc + c.items.filter((i) => i.checked).length,
    0
  );
  const overallPercent = totalItems === 0 ? 0 : Math.round((doneItems / totalItems) * 100);
  const completedCount = checklists.filter((c) => getChecklistStats(c).isCompleted).length;
  const activeList = [...checklists]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 3);

  const popularTemplates = CHECKLIST_TEMPLATES.filter((t) =>
    ['birth-certificate', 'marriage-certificate', 'police-clearance', 'visa-bundle'].includes(
      t.id
    )
  );

  return (
    <div className="screen-pad">
      {/* Hero Overview Card */}
      <section className="hero-card" aria-label="Translation readiness overview">
        <div className="hero-top">
          <div style={{ minWidth: 0 }}>
            <div className="hero-eyebrow">Your Readiness</div>
            <h1 className="hero-headline">
              {checklists.length === 0
                ? 'Start your first checklist'
                : `${doneItems} of ${totalItems} checks done`}
            </h1>
            <p className="hero-meta">
              {checklists.length === 0
                ? 'Step-by-step guidance for public documents.'
                : `${checklists.length} active doc${checklists.length === 1 ? '' : 's'} · ${completedCount} ready to submit`}
            </p>
          </div>
          <ProgressRing
            percent={overallPercent}
            size={68}
            strokeWidth={6}
            variant="light"
            label="Overall checklist completion"
          />
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="hero-btn solid"
            onClick={() => onExploreCategory('all')}
          >
            Browse Templates
          </button>
          <button type="button" className="hero-btn outline" onClick={onCreateCustom}>
            <Plus size={16} /> Custom Doc
          </button>
        </div>
      </section>

      {/* Quick Search Trigger */}
      <button
        type="button"
        onClick={onOpenSearch}
        className="search-input"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          textAlign: 'left',
          color: '#64748B',
          paddingLeft: 14,
          paddingRight: 14,
        }}
        aria-label="Search document checklists"
      >
        <Search size={18} color="#64748B" />
        <span>Search birth certificate, visa, diploma…</span>
      </button>

      {/* Category Quick Grid */}
      <section aria-label="Document categories">
        <div className="section-header" style={{ marginBottom: 10 }}>
          <h2 className="section-title">Document Categories</h2>
          <button
            type="button"
            className="text-link"
            onClick={() => onExploreCategory('all')}
          >
            View all <ChevronRight size={15} />
          </button>
        </div>
        <div className="cat-grid">
          {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="cat-tile"
              onClick={() => onExploreCategory(cat.id)}
            >
              <span
                className="cat-icon-wrap"
                style={{ background: cat.accentBg, color: cat.accentText }}
              >
                <CategoryIcon category={cat.id} size={19} />
              </span>
              <span className="cat-tile-label">{cat.shortLabel}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Active Checklists */}
      {activeList.length > 0 && (
        <section aria-label="Continue your checklists">
          <div className="section-header" style={{ marginBottom: 10 }}>
            <h2 className="section-title">Continue Working</h2>
            <button type="button" className="text-link" onClick={onGoMyDocs}>
              My Docs <ChevronRight size={15} />
            </button>
          </div>
          <div className="card-stack">
            {activeList.map((doc) => {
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
                      <CategoryIcon category={doc.category} size={19} />
                    </div>
                    <div className="doc-card-body">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <h3 className="doc-card-title">{doc.title}</h3>
                        {stats.isCompleted ? (
                          <span className="pill success">
                            <CheckCircle2 size={11} /> Done
                          </span>
                        ) : (
                          <span
                            style={{
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              color: '#1D4ED8',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {stats.percent}%
                          </span>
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
                        {stats.done} of {stats.total} completed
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
        </section>
      )}

      {/* Popular Public Document Templates */}
      <section aria-label="Popular checklists">
        <div className="section-header" style={{ marginBottom: 10 }}>
          <h2 className="section-title">Popular Checklists</h2>
        </div>
        <div className="card-stack">
          {popularTemplates.map((template) => {
            const cat = getCategoryMeta(template.category);
            return (
              <button
                key={template.id}
                type="button"
                className="doc-card"
                onClick={() => onSelectTemplate(template)}
              >
                <div className="doc-card-row" style={{ alignItems: 'center' }}>
                  <div
                    className="cat-icon-wrap"
                    style={{
                      background: cat.accentBg,
                      color: cat.accentText,
                      flexShrink: 0,
                    }}
                  >
                    <CategoryIcon category={template.category} size={19} />
                  </div>
                  <div className="doc-card-body">
                    <h3 className="doc-card-title">{template.title}</h3>
                    <p className="doc-card-sub">
                      {template.items.length} checks · {template.typicalCertification}
                    </p>
                  </div>
                  <ArrowRight size={17} color="#94A3B8" style={{ flexShrink: 0 }} />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
