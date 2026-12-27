export type CategoryId =
  | 'all'
  | 'civil'
  | 'identity'
  | 'education'
  | 'immigration'
  | 'legal'
  | 'healthcare';

export type RequirementLevel = 'required' | 'conditional' | 'optional';

export type ChecklistSection =
  | 'preparation'
  | 'translation'
  | 'certification'
  | 'submission';

export type NavTab = 'home' | 'browse' | 'mydocs' | 'guide';

export type TextScale = 'standard' | 'large';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  accentBg: string;
  accentText: string;
}

export interface ChecklistItemTemplate {
  id: string;
  title: string;
  tip: string;
  section: ChecklistSection;
  level: RequirementLevel;
}

export interface ChecklistTemplate {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<CategoryId, 'all'>;
  estimatedTime: string;
  typicalCertification: string;
  commonUseCases: string[];
  description: string;
  items: ChecklistItemTemplate[];
}

export interface UserChecklistItem extends ChecklistItemTemplate {
  checked: boolean;
  isCustom?: boolean;
}

export interface UserChecklist {
  id: string;
  templateId: string | null;
  title: string;
  category: Exclude<CategoryId, 'all'>;
  sourceLang: string;
  targetLang: string;
  authority: string;
  notes: string;
  items: UserChecklistItem[];
  createdAt: string;
  updatedAt: string;
  isArchived?: boolean;
}

export interface GuideArticle {
  id: string;
  title: string;
  summary: string;
  badge: string;
  points: { heading: string; body: string }[];
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}
