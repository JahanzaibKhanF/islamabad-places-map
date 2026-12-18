import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FilterPanel } from '../src/components/FilterPanel'

function renderPanel() {
  const props = {
    sectorNames: ['F-6', 'F-7'],
    onCategoryChange: vi.fn(),
    onSectorChange: vi.fn(),
  }
  render(<FilterPanel {...props} />)
  return props
}

describe('FilterPanel', () => {
  it('reports the chosen category', async () => {
    const { onCategoryChange } = renderPanel()

    await userEvent.selectOptions(screen.getByLabelText('Category'), 'park')

    expect(onCategoryChange).toHaveBeenCalledWith('park')
  })

  it('reports no sector when "All sectors" is chosen', async () => {
    const { onSectorChange } = renderPanel()

    await userEvent.selectOptions(screen.getByLabelText('Sector'), 'F-7')
    await userEvent.selectOptions(screen.getByLabelText('Sector'), 'All sectors')

    expect(onSectorChange).toHaveBeenLastCalledWith(undefined)
  })
})
