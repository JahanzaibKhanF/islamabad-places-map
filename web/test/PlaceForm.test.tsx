import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PlaceForm, type PlaceDraft } from '../src/components/PlaceForm'

function renderForm(draft: PlaceDraft) {
  const props = { onPickLocation: vi.fn(), onSubmit: vi.fn(), onCancel: vi.fn() }
  render(<PlaceForm draft={draft} picking={false} {...props} />)
  return props
}

describe('PlaceForm', () => {
  it('cannot be saved before a location is chosen', () => {
    renderForm({ name: '', category: 'park', description: '' })

    expect(screen.getByRole('button', { name: 'Save place' })).toBeDisabled()
  })

  it('submits the entered values with the chosen location', async () => {
    const { onSubmit } = renderForm({
      name: '',
      category: 'park',
      description: '',
      location: [73.05, 33.7],
    })

    await userEvent.type(screen.getByLabelText('Name'), 'Rose Garden')
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'landmark')
    await userEvent.type(screen.getByLabelText('Description'), 'Flowers')
    await userEvent.click(screen.getByRole('button', { name: 'Save place' }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Rose Garden',
      category: 'landmark',
      description: 'Flowers',
      location: [73.05, 33.7],
    })
  })

  it('shows the edit title for an existing place', () => {
    renderForm({ id: 3, name: 'F-9 Park', category: 'park', description: '', location: [73, 33] })

    expect(screen.getByRole('heading', { name: 'Edit place' })).toBeInTheDocument()
  })
})
