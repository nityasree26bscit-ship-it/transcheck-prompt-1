import {
  FileText,
  GraduationCap,
  HeartPulse,
  IdCard,
  Plane,
  Scale,
  Users,
} from 'lucide-react';
import type { CategoryId } from '../types';
import { CATEGORIES } from '../data/templates';

interface CategoryIconProps {
  category: CategoryId;
  size?: number;
}

export function getCategoryMeta(category: CategoryId) {
  return CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];
}

export function CategoryIcon({ category, size = 18 }: CategoryIconProps) {
  switch (category) {
    case 'civil':
      return <Users size={size} strokeWidth={2} />;
    case 'identity':
      return <IdCard size={size} strokeWidth={2} />;
    case 'education':
      return <GraduationCap size={size} strokeWidth={2} />;
    case 'immigration':
      return <Plane size={size} strokeWidth={2} />;
    case 'legal':
      return <Scale size={size} strokeWidth={2} />;
    case 'healthcare':
      return <HeartPulse size={size} strokeWidth={2} />;
    default:
      return <FileText size={size} strokeWidth={2} />;
  }
}
