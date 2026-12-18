import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PlaceList } from '../src/components/PlaceList'
import type { PlaceFeature } from '../src/types'

const park: PlaceFeature = {
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [73.0245, 33.7003] },
  properties: {
    id: 4,
    name: 'F-9 Park',
    category: 'park',
    description: 'A large park.',
    sector: 'F-9',
  },
}

describe('PlaceList', () => {
  it('shows a message when there are no places', () => {
    render(<PlaceList places={[]} onSelect={vi.fn()} onEdit={vi.fn()} />)

    expect(screen.getByText('No places match these filters.')).toBeInTheDocument()
  })

  it('selects a place when it is clicked', async () => {
    const onSelect = vi.fn()
    render(<PlaceList places={[park]} onSelect={onSelect} onEdit={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: /F-9 Park/ }))

    expect(onSelect).toHaveBeenCalledWith(4)
  })

  it('offers editing for the selected place', async () => {
    const onEdit = vi.fn()
    render(<PlaceList places={[park]} selectedId={4} onSelect={vi.fn()} onEdit={onEdit} />)

    expect(screen.getByText('A large park.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Edit place' }))

    expect(onEdit).toHaveBeenCalledWith(park)
  })
})
