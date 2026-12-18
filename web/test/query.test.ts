import { describe, expect, it } from 'vitest'
import { placesQueryString } from '../src/lib/query'

describe('placesQueryString', () => {
  it('returns an empty string without filters', () => {
    expect(placesQueryString({})).toBe('')
  })

  it('encodes category, sector and bounding box', () => {
    const query = placesQueryString({
      category: 'park',
      sector: 'F-7',
      area: { kind: 'box', bbox: [73, 33.6, 73.1, 33.8] },
    })

    expect(query).toBe('?category=park&sector=F-7&bbox=73%2C33.6%2C73.1%2C33.8')
  })

  it('encodes a radius search', () => {
    const query = placesQueryString({
      area: { kind: 'radius', center: [73.05, 33.7], radius: 500 },
    })

    expect(query).toBe('?near=73.05%2C33.7&radius=500')
  })
})
