import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CATEGORIES, COMMON_AUTHORITIES, LANGUAGES } from '../data/templates';
import type { CategoryId } from '../types';
import { BottomSheet } from './BottomSheet';

interface CreateCustomSheetProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: {
    title: string;
    category: Exclude<CategoryId, 'all'>;
    sourceLang: string;
    targetLang: string;
    authority: string;
    starterItems?: string[];
  }) => void;
}

export function CreateCustomSheet({ open, onClose, onCreate }: CreateCustomSheetProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Exclude<CategoryId, 'all'>>('civil');
  const [sourceLang, setSourceLang] = useState('Spanish');
  const [targetLang, setTargetLang] = useState('English');
  const [authority, setAuthority] = useState('');
  const [itemsText, setItemsText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a document name.');
      return;
    }
    const starterItems = itemsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    onCreate({
      title: title.trim(),
      category,
      sourceLang,
      targetLang,
      authority: authority.trim(),
      starterItems: starterItems.length > 0 ? starterItems : undefined,
    });
    setTitle('');
    setAuthority('');
    setItemsText('');
    setError('');
    onClose();
  };

  return (
    <BottomSheet open={open} title="New Custom Checklist" onClose={onClose}>
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        <label className="field">
          <span className="field-label">Document name *</span>
          <input
            className="input"
            placeholder="e.g., Divorce Decree, Tax Return, Lease"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            autoFocus
          />
          {error && (
            <span style={{ fontSize: '0.78rem', color: '#B91C1C', fontWeight: 600 }}>
              {error}
            </span>
          )}
        </label>

        <label className="field">
          <span className="field-label">Category</span>
          <select
            className="select"
            value={category}
            onChange={(e) => setCategory(e.target.value as Exclude<CategoryId, 'all'>)}
          >
            {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </label>

        <div className="form-grid-2">
          <label className="field">
            <span className="field-label">From</span>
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
            <span className="field-label">To</span>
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
            list="custom-authorities"
            placeholder="e.g., City Clerk, Consulate, Employer"
            value={authority}
            onChange={(e) => setAuthority(e.target.value)}
          />
          <datalist id="custom-authorities">
            {COMMON_AUTHORITIES.map((auth) => (
              <option key={auth} value={auth} />
            ))}
          </datalist>
        </label>

        <label className="field">
          <span className="field-label">
            Custom checklist steps (optional, one per line)
          </span>
          <textarea
            className="textarea"
            placeholder="Leave blank to start with 4 essential translation steps..."
            value={itemsText}
            onChange={(e) => setItemsText(e.target.value)}
          />
        </label>

        <button type="submit" className="btn btn-primary btn-full">
          <Plus size={18} /> Create Checklist
        </button>
      </form>
    </BottomSheet>
  );
}
