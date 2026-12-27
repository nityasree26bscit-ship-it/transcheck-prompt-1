import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Globe,
  HelpCircle,
  MoreVertical,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { COMMON_AUTHORITIES, LANGUAGES, SECTION_META } from '../data/templates';
import type {
  ChecklistSection,
  RequirementLevel,
  UserChecklist,
  UserChecklistItem,
} from '../types';
import { buildExportText, getChecklistStats } from '../utils/checklist';
import { BottomSheet } from '../components/BottomSheet';
import { ProgressRing } from '../components/ProgressRing';

type ItemFilter = 'all' | 'remaining' | 'required' | 'done';

interface ChecklistDetailScreenProps {
  checklist: UserChecklist;
  onBack: () => void;
  onUpdate: (updated: UserChecklist) => void;
  onDelete: (id: string) => void;
  onNotify: (message: string) => void;
}

export function ChecklistDetailScreen({
  checklist,
  onBack,
  onUpdate,
  onDelete,
  onNotify,
}: ChecklistDetailScreenProps) {
  const [filter, setFilter] = useState<ItemFilter>('all');
  const [openTipId, setOpenTipId] = useState<string | null>(null);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [showMenuSheet, setShowMenuSheet] = useState(false);
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Add item form state
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemSection, setNewItemSection] = useState<ChecklistSection>('preparation');
  const [newItemLevel, setNewItemLevel] = useState<RequirementLevel>('required');
  const [newItemTip, setNewItemTip] = useState('');

  // Edit checklist metadata form state
  const [editTitle, setEditTitle] = useState(checklist.title);
  const [editSourceLang, setEditSourceLang] = useState(checklist.sourceLang);
  const [editTargetLang, setEditTargetLang] = useState(checklist.targetLang);
  const [editAuthority, setEditAuthority] = useState(checklist.authority);

  const stats = useMemo(() => getChecklistStats(checklist), [checklist]);

  const filteredItems = useMemo(() => {
    return checklist.items.filter((item) => {
      if (filter === 'remaining') return !item.checked;
      if (filter === 'required') return item.level === 'required';
      if (filter === 'done') return item.checked;
      return true;
    });
  }, [checklist.items, filter]);

  const groupedSections = useMemo(() => {
    const order: ChecklistSection[] = [
      'preparation',
      'translation',
      'certification',
      'submission',
    ];
    return order
      .map((sec) => ({
        id: sec,
        meta: SECTION_META[sec],
        items: filteredItems.filter((i) => i.section === sec),
        allInSection: checklist.items.filter((i) => i.section === sec),
      }))
      .filter((g) => g.items.length > 0);
  }, [filteredItems, checklist.items]);

  const toggleItem = (itemId: string) => {
    const items = checklist.items.map((item) =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    onUpdate({ ...checklist, items, updatedAt: new Date().toISOString() });
  };

  const removeCustomItem = (itemId: string) => {
    const items = checklist.items.filter((item) => item.id !== itemId);
    onUpdate({ ...checklist, items, updatedAt: new Date().toISOString() });
    onNotify('Custom step removed');
  };

  const handleAddItem = (e: FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;
    const item: UserChecklistItem = {
      id: `custom-item-${Date.now().toString(36)}`,
      title: newItemTitle.trim(),
      tip: newItemTip.trim() || 'Added custom verification step.',
      section: newItemSection,
      level: newItemLevel,
      checked: false,
      isCustom: true,
    };
    onUpdate({
      ...checklist,
      items: [...checklist.items, item],
      updatedAt: new Date().toISOString(),
    });
    setNewItemTitle('');
    setNewItemTip('');
    setShowAddSheet(false);
    onNotify('Step added to checklist');
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    onUpdate({
      ...checklist,
      title: editTitle.trim(),
      sourceLang: editSourceLang,
      targetLang: editTargetLang,
      authority: editAuthority.trim(),
      updatedAt: new Date().toISOString(),
    });
    setShowEditSheet(false);
    onNotify('Checklist details updated');
  };

  const handleCopySummary = async () => {
    const text = buildExportText(checklist);
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Checklist summary copied');
    } catch {
      onNotify('Copy failed — try Print / PDF');
    }
    setShowMenuSheet(false);
  };

  const handlePrint = () => {
    setShowMenuSheet(false);
    setTimeout(() => window.print(), 120);
  };

  const handleReset = () => {
    onUpdate({
      ...checklist,
      items: checklist.items.map((item) => ({ ...item, checked: false })),
      updatedAt: new Date().toISOString(),
    });
    setShowMenuSheet(false);
    onNotify('Checklist progress reset');
  };

  return (
    <>
      {/* Sticky Contextual Header */}
      <header className="top-bar bordered no-print">
        <button
          type="button"
          className="icon-btn"
          onClick={onBack}
          aria-label="Go back"
        >
          <ArrowLeft size={19} />
        </button>
        <div style={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: '0.96rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {checklist.title}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 500 }}>
            {stats.done} of {stats.total} completed
          </div>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            setConfirmDelete(false);
            setShowMenuSheet(true);
          }}
          aria-label="Checklist options"
        >
          <MoreVertical size={19} />
        </button>
      </header>

      <div className="app-scroll no-nav">
        <div className="screen-pad" style={{ paddingTop: 14 }}>
          {/* Summary Card */}
          <section className="detail-summary-card">
            <div className="detail-summary-top">
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="meta-row" style={{ marginBottom: 8 }}>
                  <button
                    type="button"
                    className="lang-pair-pill"
                    onClick={() => {
                      setEditTitle(checklist.title);
                      setEditSourceLang(checklist.sourceLang);
                      setEditTargetLang(checklist.targetLang);
                      setEditAuthority(checklist.authority);
                      setShowEditSheet(true);
                    }}
                  >
                    <Globe size={13} />
                    {checklist.sourceLang} → {checklist.targetLang}
                  </button>
                </div>
                <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0F172A' }}>
                  Required steps: {stats.requiredDone} / {stats.requiredTotal}
                </div>
                {checklist.authority ? (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: '0.78rem',
                      color: '#475569',
                      marginTop: 4,
                    }}
                  >
                    <Building2 size={13} /> {checklist.authority}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 4 }}>
                    Tap language pair to add receiving office
                  </div>
                )}
              </div>
              <ProgressRing
                percent={stats.percent}
                size={68}
                strokeWidth={6}
                variant="brand"
                label="Checklist progress"
              />
            </div>

            <div className="progress-track">
              <div
                className={`progress-fill ${stats.isCompleted ? 'done' : ''}`}
                style={{ width: `${stats.percent}%` }}
              />
            </div>
          </section>

          {/* Ready Banner */}
          {stats.isCompleted ? (
            <div className="ready-banner" role="status">
              <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
              <span>All checks complete — your document packet is ready to submit.</span>
            </div>
          ) : stats.requiredReady ? (
            <div className="ready-banner" role="status">
              <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
              <span>Every required step is checked. Review optional items if needed.</span>
            </div>
          ) : null}

          {/* Filter Chips */}
          <div className="chip-row no-print" role="tablist" aria-label="Filter steps">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className={`chip ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({stats.total})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'remaining'}
              className={`chip ${filter === 'remaining' ? 'active' : ''}`}
              onClick={() => setFilter('remaining')}
            >
              Remaining ({stats.remaining})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'required'}
              className={`chip ${filter === 'required' ? 'active' : ''}`}
              onClick={() => setFilter('required')}
            >
              Required ({stats.requiredTotal})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'done'}
              className={`chip ${filter === 'done' ? 'active' : ''}`}
              onClick={() => setFilter('done')}
            >
              Done ({stats.done})
            </button>
          </div>

          {/* Checklist Sections */}
          {groupedSections.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <CheckCircle2 size={22} />
              </div>
              <h3>No items in this filter</h3>
              <p>Everything here is already complete or filtered out.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setFilter('all')}
              >
                Show all steps
              </button>
            </div>
          ) : (
            groupedSections.map((group) => {
              const secDone = group.allInSection.filter((i) => i.checked).length;
              return (
                <section key={group.id} className="detail-section-block">
                  <div className="detail-section-header">
                    <h2 className="detail-section-title">{group.meta.label}</h2>
                    <span className="detail-section-count">
                      {secDone}/{group.allInSection.length}
                    </span>
                  </div>
                  <div className="card-stack" style={{ gap: 8 }}>
                    {group.items.map((item) => {
                      const tipOpen = openTipId === item.id;
                      return (
                        <div
                          key={item.id}
                          className={`check-card ${item.checked ? 'checked' : ''}`}
                        >
                          <div className="check-row">
                            <button
                              type="button"
                              className="check-toggle-btn"
                              onClick={() => toggleItem(item.id)}
                              aria-pressed={item.checked}
                              aria-label={`${item.checked ? 'Uncheck' : 'Check'}: ${item.title}`}
                            >
                              <span className="checkbox-visual" aria-hidden="true">
                                {item.checked && <Check size={14} strokeWidth={3} />}
                              </span>
                              <div style={{ minWidth: 0 }}>
                                <div className="check-title">{item.title}</div>
                                <div className="check-meta">
                                  {item.level === 'required' && (
                                    <span className="pill warning">Required</span>
                                  )}
                                  {item.level === 'conditional' && (
                                    <span className="pill brand">Conditional</span>
                                  )}
                                  {item.level === 'optional' && (
                                    <span className="pill neutral">Optional</span>
                                  )}
                                  {item.isCustom && (
                                    <span className="pill neutral">Custom</span>
                                  )}
                                </div>
                              </div>
                            </button>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              {item.isCustom && (
                                <button
                                  type="button"
                                  className="info-toggle no-print"
                                  onClick={() => removeCustomItem(item.id)}
                                  aria-label={`Remove ${item.title}`}
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                              <button
                                type="button"
                                className={`info-toggle no-print ${tipOpen ? 'open' : ''}`}
                                onClick={() => setOpenTipId(tipOpen ? null : item.id)}
                                aria-expanded={tipOpen}
                                aria-label="Show explanation"
                              >
                                <HelpCircle size={18} />
                              </button>
                            </div>
                          </div>

                          {tipOpen && (
                            <div className="check-tip">
                              <span className="check-tip-label">Why this matters</span>
                              {item.tip}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}

          {/* Add Custom Step */}
          <button
            type="button"
            className="btn btn-secondary btn-full no-print"
            onClick={() => setShowAddSheet(true)}
          >
            <Plus size={17} /> Add custom step
          </button>

          {/* Notes Section */}
          <section className="detail-summary-card">
            <label className="field">
              <span className="field-label">Notes & References</span>
              <textarea
                className="textarea"
                placeholder="Translator contact, order number, submission deadline, apostille office…"
                value={checklist.notes}
                onChange={(e) =>
                  onUpdate({
                    ...checklist,
                    notes: e.target.value,
                    updatedAt: new Date().toISOString(),
                  })
                }
              />
            </label>
          </section>
        </div>
      </div>

      {/* Add Step Sheet */}
      <BottomSheet
        open={showAddSheet}
        title="Add Custom Step"
        onClose={() => setShowAddSheet(false)}
      >
        <form
          onSubmit={handleAddItem}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <label className="field">
            <span className="field-label">Step title *</span>
            <input
              className="input"
              placeholder="e.g., Translate embassy cover letter"
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              autoFocus
            />
          </label>

          <div className="form-grid-2">
            <label className="field">
              <span className="field-label">Section</span>
              <select
                className="select"
                value={newItemSection}
                onChange={(e) => setNewItemSection(e.target.value as ChecklistSection)}
              >
                <option value="preparation">Before Translation</option>
                <option value="translation">Accuracy & Format</option>
                <option value="certification">Certification</option>
                <option value="submission">Final Review</option>
              </select>
            </label>

            <label className="field">
              <span className="field-label">Priority</span>
              <select
                className="select"
                value={newItemLevel}
                onChange={(e) => setNewItemLevel(e.target.value as RequirementLevel)}
              >
                <option value="required">Required</option>
                <option value="conditional">Conditional</option>
                <option value="optional">Optional</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span className="field-label">Helpful note (optional)</span>
            <textarea
              className="textarea"
              placeholder="Remind yourself what to double-check..."
              value={newItemTip}
              onChange={(e) => setNewItemTip(e.target.value)}
            />
          </label>

          <button type="submit" className="btn btn-primary btn-full">
            <Plus size={17} /> Add Step
          </button>
        </form>
      </BottomSheet>

      {/* Edit Details Sheet */}
      <BottomSheet
        open={showEditSheet}
        title="Edit Checklist Details"
        onClose={() => setShowEditSheet(false)}
      >
        <form
          onSubmit={handleSaveEdit}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <label className="field">
            <span className="field-label">Checklist title *</span>
            <input
              className="input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
            />
          </label>
          <div className="form-grid-2">
            <label className="field">
              <span className="field-label">From</span>
              <select
                className="select"
                value={editSourceLang}
                onChange={(e) => setEditSourceLang(e.target.value)}
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">To</span>
              <select
                className="select"
                value={editTargetLang}
                onChange={(e) => setEditTargetLang(e.target.value)}
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span className="field-label">Receiving office</span>
            <input
              className="input"
              list="edit-authorities"
              value={editAuthority}
              onChange={(e) => setEditAuthority(e.target.value)}
              placeholder="e.g., USCIS, Embassy, Court"
            />
            <datalist id="edit-authorities">
              {COMMON_AUTHORITIES.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </label>
          <button type="submit" className="btn btn-primary btn-full">
            Save Changes
          </button>
        </form>
      </BottomSheet>

      {/* Actions Menu Sheet */}
      <BottomSheet
        open={showMenuSheet}
        title="Checklist Options"
        onClose={() => {
          setShowMenuSheet(false);
          setConfirmDelete(false);
        }}
      >
        <button
          type="button"
          className="list-row-btn"
          onClick={() => {
            setEditTitle(checklist.title);
            setEditSourceLang(checklist.sourceLang);
            setEditTargetLang(checklist.targetLang);
            setEditAuthority(checklist.authority);
            setShowMenuSheet(false);
            setShowEditSheet(true);
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <Edit3 size={18} /> Edit title, languages & office
          </span>
        </button>

        <button type="button" className="list-row-btn" onClick={handleCopySummary}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <Copy size={18} /> Copy text summary
          </span>
        </button>

        <button type="button" className="list-row-btn" onClick={handlePrint}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <Printer size={18} /> Print / Save as PDF
          </span>
        </button>

        <button type="button" className="list-row-btn" onClick={handleReset}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <RotateCcw size={18} /> Reset all checkboxes
          </span>
        </button>

        <div className="divider" />

        {!confirmDelete ? (
          <button
            type="button"
            className="list-row-btn danger"
            onClick={() => setConfirmDelete(true)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <Trash2 size={18} /> Delete checklist
            </span>
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '0.84rem', color: '#B91C1C', fontWeight: 600 }}>
              Delete “{checklist.title}” permanently?
            </div>
            <div className="form-grid-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setShowMenuSheet(false);
                  onDelete(checklist.id);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
