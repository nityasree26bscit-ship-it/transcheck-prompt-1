import { ArrowRight, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { COMMON_AUTHORITIES, LANGUAGES } from '../data/templates';
import type { ChecklistTemplate } from '../types';
import { BottomSheet } from './BottomSheet';
import { CategoryIcon, getCategoryMeta } from './CategoryIcon';

interface StartChecklistSheetProps {
  template: ChecklistTemplate | null;
  onClose: () => void;
  onStart: (
    template: ChecklistTemplate,
    options: { sourceLang: string; targetLang: string; authority: string }
  ) => void;
}

export function StartChecklistSheet({
  template,
  onClose,
  onStart,
}: StartChecklistSheetProps) {
  const [sourceLang, setSourceLang] = useState('Spanish');
  const [targetLang, setTargetLang] = useState('English');
  const [authority, setAuthority] = useState('');

  useEffect(() => {
    if (template) {
      setAuthority('');
    }
  }, [template]);

  if (!template) return null;
  const cat = getCategoryMeta(template.category);

  return (
    <BottomSheet open={!!template} title="Start Checklist" onClose={onClose}>
      <div
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'flex-start',
          padding: 13,
          borderRadius: 14,
          background: '#F8FAFC',
          border: '1px solid #E2E8F0',
        }}
      >
        <div
          className="cat-icon-wrap"
          style={{ background: cat.accentBg, color: cat.accentText, flexShrink: 0 }}
        >
          <CategoryIcon category={template.category} size={20} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{template.title}</div>
          <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: 2 }}>
            {template.description}
          </div>
          <div className="meta-row" style={{ marginTop: 8 }}>
            <span className="pill brand">
              <CheckCircle2 size={12} /> {template.items.length} steps
            </span>
            <span className="pill neutral">
              <Clock size={12} /> {template.estimatedTime}
            </span>
            <span className="pill success">
              <ShieldCheck size={12} /> {template.typicalCertification}
            </span>
          </div>
        </div>
      </div>

      <div className="form-grid-2">
        <label className="field">
          <span className="field-label">Original language</span>
          <select
            className="select"
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Translate into</span>
          <select
            className="select"
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        <span className="field-label">Receiving office (optional)</span>
        <input
          className="input"
          list="transcheck-authorities"
          placeholder="e.g., USCIS, Embassy, University"
          value={authority}
          onChange={(e) => setAuthority(e.target.value)}
        />
        <datalist id="transcheck-authorities">
          {COMMON_AUTHORITIES.map((auth) => (
            <option key={auth} value={auth} />
          ))}
        </datalist>
      </label>

      <div>
        <div
          style={{
            fontSize: '0.78rem',
            fontWeight: 600,
            color: '#64748B',
            marginBottom: 6,
          }}
        >
          Common uses
        </div>
        <div className="meta-row">
          {template.commonUseCases.map((u) => (
            <span key={u} className="pill neutral">
              {u}
            </span>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary btn-full"
        onClick={() =>
          onStart(template, {
            sourceLang,
            targetLang,
            authority: authority.trim(),
          })
        }
      >
        Open Checklist <ArrowRight size={17} />
      </button>
    </BottomSheet>
  );
}
