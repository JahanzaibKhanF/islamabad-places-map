import { useState, type FormEvent } from 'react'
import { categoryLabel } from '../lib/categories'
import { CATEGORIES, type Category, type PlaceInput, type Position } from '../types'

export interface PlaceDraft {
  id?: number
  name: string
  category: Category
  description: string
  location?: Position
}

interface PlaceFormProps {
  draft: PlaceDraft
  picking: boolean
  error?: string
  onPickLocation: () => void
  onSubmit: (input: PlaceInput) => void
  onCancel: () => void
}

export function PlaceForm({
  draft,
  picking,
  error,
  onPickLocation,
  onSubmit,
  onCancel,
}: PlaceFormProps) {
  const [name, setName] = useState(draft.name)
  const [category, setCategory] = useState(draft.category)
  const [description, setDescription] = useState(draft.description)
  const { location } = draft

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (location) onSubmit({ name, category, description, location })
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <h2 className="text-base font-semibold text-slate-900">
        {draft.id ? 'Edit place' : 'Add a place'}
      </h2>
      <label className="field">
        <span>Name</span>
        <input
          required
          maxLength={120}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <label className="field">
        <span>Category</span>
        <select value={category} onChange={(event) => setCategory(event.target.value as Category)}>
          {CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {categoryLabel(value)}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Description</span>
        <textarea
          rows={3}
          maxLength={500}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-600">
          {location
            ? `${location[1].toFixed(5)}, ${location[0].toFixed(5)}`
            : 'No location chosen yet'}
        </span>
        <button type="button" className="link" aria-pressed={picking} onClick={onPickLocation}>
          {picking ? 'Click the map…' : 'Pick on map'}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={!location}>
          Save place
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
