import type { ChecklistTemplate, UserChecklist, UserChecklistItem } from '../types';

export function createChecklistFromTemplate(
  template: ChecklistTemplate,
  options?: {
    sourceLang?: string;
    targetLang?: string;
    authority?: string;
  }
): UserChecklist {
  const now = new Date().toISOString();
  const uid = `${template.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id: uid,
    templateId: template.id,
    title: template.title,
    category: template.category,
    sourceLang: options?.sourceLang ?? 'Spanish',
    targetLang: options?.targetLang ?? 'English',
    authority: options?.authority ?? '',
    notes: '',
    items: template.items.map((item) => ({
      ...item,
      checked: false,
      isCustom: false,
    })),
    createdAt: now,
    updatedAt: now,
  };
}

export function createCustomChecklist(input: {
  title: string;
  category: UserChecklist['category'];
  sourceLang: string;
  targetLang: string;
  authority: string;
  starterItems?: string[];
}): UserChecklist {
  const now = new Date().toISOString();
  const uid = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const defaults: UserChecklistItem[] =
    input.starterItems && input.starterItems.length > 0
      ? input.starterItems.map((title, idx) => ({
          id: `${uid}-item-${idx}`,
          title,
          tip: 'Custom verification step added by you.',
          section: 'preparation',
          level: 'required',
          checked: false,
          isCustom: true,
        }))
      : [
          {
            id: `${uid}-item-1`,
            title: 'Scan all pages clearly (front & back)',
            tip: 'Ensure stamps, margins, and signatures are sharp and uncropped.',
            section: 'preparation',
            level: 'required',
            checked: false,
          },
          {
            id: `${uid}-item-2`,
            title: 'Verify names, dates, and official numbers match passport',
            tip: 'Use unambiguous written month names (e.g., 12 May 2026).',
            section: 'translation',
            level: 'required',
            checked: false,
          },
          {
            id: `${uid}-item-3`,
            title: 'Attach signed Certificate of Accuracy',
            tip: 'Confirm translator signature, date, language pair, and contact info.',
            section: 'certification',
            level: 'required',
            checked: false,
          },
          {
            id: `${uid}-item-4`,
            title: 'Bundle copy of original with final translation',
            tip: 'Check portal file-size limits and save a backup PDF.',
            section: 'submission',
            level: 'required',
            checked: false,
          },
        ];

  return {
    id: uid,
    templateId: null,
    title: input.title.trim(),
    category: input.category,
    sourceLang: input.sourceLang,
    targetLang: input.targetLang,
    authority: input.authority.trim(),
    notes: '',
    items: defaults,
    createdAt: now,
    updatedAt: now,
  };
}

export function getChecklistStats(checklist: UserChecklist) {
  const total = checklist.items.length;
  const done = checklist.items.filter((i) => i.checked).length;
  const requiredTotal = checklist.items.filter((i) => i.level === 'required').length;
  const requiredDone = checklist.items.filter((i) => i.level === 'required' && i.checked).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const requiredReady = requiredTotal > 0 && requiredDone === requiredTotal;
  const isCompleted = total > 0 && done === total;

  return {
    total,
    done,
    remaining: total - done,
    requiredTotal,
    requiredDone,
    requiredReady,
    percent,
    isCompleted,
  };
}

export function formatRelativeDate(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function buildExportText(checklist: UserChecklist): string {
  const stats = getChecklistStats(checklist);
  const lines: string[] = [
    `TRANSCHECK — ${checklist.title}`,
    `Languages: ${checklist.sourceLang} → ${checklist.targetLang}`,
  ];
  if (checklist.authority) {
    lines.push(`Receiving Office: ${checklist.authority}`);
  }
  lines.push(
    `Progress: ${stats.done}/${stats.total} completed (${stats.percent}%) | Required: ${stats.requiredDone}/${stats.requiredTotal}`,
    ''
  );

  for (const item of checklist.items) {
    const box = item.checked ? '[x]' : '[ ]';
    const tag = item.level === 'required' ? ' (Required)' : item.level === 'conditional' ? ' (Conditional)' : '';
    lines.push(`${box} ${item.title}${tag}`);
  }

  if (checklist.notes.trim()) {
    lines.push('', 'Notes:', checklist.notes.trim());
  }

  lines.push('', 'Generated with Transcheck — Public Document Translation Checklists');
  return lines.join('\n');
}
