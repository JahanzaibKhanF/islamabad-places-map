import type { Category } from '../types'

export const CATEGORY_COLORS: Record<Category, string> = {
  landmark: '#7c3aed',
  park: '#16a34a',
  market: '#ea580c',
  mall: '#db2777',
  hospital: '#dc2626',
  university: '#2563eb',
  office: '#475569',
}

export function categoryLabel(category: Category): string {
  return category.charAt(0).toUpperCase() + category.slice(1)
}
