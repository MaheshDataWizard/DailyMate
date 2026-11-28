import { Category } from '@/types';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'work',
    name: 'Work',
    color: '#2563EB', // Study Blue
    icon: 'briefcase-outline',
    isDefault: true,
  },
  {
    id: 'personal',
    name: 'Personal',
    color: '#8B5CF6', // Purple
    icon: 'person-outline',
    isDefault: true,
  },
  {
    id: 'study',
    name: 'Study',
    color: '#059669', // Emerald
    icon: 'book-outline',
    isDefault: true,
  },
  {
    id: 'shopping',
    name: 'Shopping',
    color: '#D97706', // Amber
    icon: 'cart-outline',
    isDefault: true,
  },
  {
    id: 'health',
    name: 'Health',
    color: '#DC2626', // Red
    icon: 'fitness-outline',
    isDefault: true,
  },
  {
    id: 'other',
    name: 'Other',
    color: '#6B7280', // Gray
    icon: 'grid-outline',
    isDefault: true,
  },
];
