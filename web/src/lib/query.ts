import type { PlaceFilters } from '../types'

export function placesQueryString({ category, sector, area }: PlaceFilters): string {
  const params = new URLSearchParams()

  if (category) params.set('category', category)
  if (sector) params.set('sector', sector)
  if (area?.kind === 'box') params.set('bbox', area.bbox.join(','))
  if (area?.kind === 'radius') {
    params.set('near', area.center.join(','))
    params.set('radius', String(area.radius))
  }

  const query = params.toString()
  return query ? `?${query}` : ''
}
