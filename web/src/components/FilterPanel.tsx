import { categoryLabel } from '../lib/categories'
import { CATEGORIES, type Category } from '../types'

interface FilterPanelProps {
  category?: Category
  sector?: string
  sectorNames: string[]
  onCategoryChange: (category?: Category) => void
  onSectorChange: (sector?: string) => void
}

export function FilterPanel({
  category,
  sector,
  sectorNames,
  onCategoryChange,
  onSectorChange,
}: FilterPanelProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="field">
        <span>Category</span>
        <select
          value={category ?? ''}
          onChange={(event) => onCategoryChange((event.target.value as Category) || undefined)}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {categoryLabel(value)}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Sector</span>
        <select
          value={sector ?? ''}
          onChange={(event) => onSectorChange(event.target.value || undefined)}
        >
          <option value="">All sectors</option>
          {sectorNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
