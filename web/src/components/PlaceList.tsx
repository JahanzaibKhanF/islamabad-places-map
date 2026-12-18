import { CATEGORY_COLORS, categoryLabel } from '../lib/categories'
import type { PlaceFeature } from '../types'

interface PlaceListProps {
  places: PlaceFeature[]
  selectedId?: number
  onSelect: (id: number) => void
  onEdit: (place: PlaceFeature) => void
}

export function PlaceList({ places, selectedId, onSelect, onEdit }: PlaceListProps) {
  if (places.length === 0) {
    return <p className="py-6 text-center text-sm text-slate-500">No places match these filters.</p>
  }

  return (
    <ul className="divide-y divide-slate-100">
      {places.map((place) => {
        const { id, name, category, description, sector } = place.properties
        const selected = id === selectedId

        return (
          <li key={id} className={selected ? 'bg-amber-50' : undefined}>
            <button
              type="button"
              className="w-full px-1 py-3 text-left"
              aria-current={selected}
              onClick={() => onSelect(id)}
            >
              <span className="flex items-center gap-2 font-medium text-slate-900">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: CATEGORY_COLORS[category] }}
                />
                {name}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                {categoryLabel(category)} · {sector ?? 'Outside sectors'}
              </span>
              {selected && description && (
                <span className="mt-2 block text-sm text-slate-600">{description}</span>
              )}
            </button>
            {selected && (
              <button type="button" className="link mb-3 ml-1" onClick={() => onEdit(place)}>
                Edit place
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
