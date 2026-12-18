import { describe, expect, it } from 'vitest'
import { areaCollection, boxFromCorners, circlePolygon } from '../src/lib/geometry'

describe('boxFromCorners', () => {
  it('orders corners from south-west to north-east', () => {
    expect(boxFromCorners([73.1, 33.6], [73.0, 33.8])).toEqual([73.0, 33.6, 73.1, 33.8])
  })
})

describe('circlePolygon', () => {
  const center: [number, number] = [73.05, 33.7]
  const ring = circlePolygon(center, 1_000).coordinates[0]!

  it('returns a closed ring', () => {
    expect(ring[0]).toEqual(ring[ring.length - 1])
  })

  it('places the northern edge about the radius away', () => {
    const northLat = Math.max(...ring.map(([, lat]) => lat!))
    const meters = (northLat - center[1]) * 111_195

    expect(meters).toBeCloseTo(1_000, -1)
  })
})

describe('areaCollection', () => {
  it('is empty without an area', () => {
    expect(areaCollection(undefined).features).toHaveLength(0)
  })

  it('wraps a box in a polygon feature', () => {
    const { features } = areaCollection({ kind: 'box', bbox: [73, 33.6, 73.1, 33.8] })

    expect(features[0]?.geometry.type).toBe('Polygon')
  })
})
