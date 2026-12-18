import type { Feature, FeatureCollection, Polygon } from 'geojson'
import type { Area, BBox, Position } from '../types'

const EARTH_RADIUS_METERS = 6_371_008.8
const CIRCLE_STEPS = 64

export function boxFromCorners([lng1, lat1]: Position, [lng2, lat2]: Position): BBox {
  return [Math.min(lng1, lng2), Math.min(lat1, lat2), Math.max(lng1, lng2), Math.max(lat1, lat2)]
}

export function boxPolygon([minLng, minLat, maxLng, maxLat]: BBox): Polygon {
  return {
    type: 'Polygon',
    coordinates: [
      [
        [minLng, minLat],
        [maxLng, minLat],
        [maxLng, maxLat],
        [minLng, maxLat],
        [minLng, minLat],
      ],
    ],
  }
}

export function circlePolygon([lng, lat]: Position, radius: number): Polygon {
  const latRadians = (lat * Math.PI) / 180
  const dLat = (radius / EARTH_RADIUS_METERS) * (180 / Math.PI)
  const dLng = dLat / Math.cos(latRadians)

  const ring: Position[] = Array.from({ length: CIRCLE_STEPS }, (_, step) => {
    const angle = (step / CIRCLE_STEPS) * 2 * Math.PI
    return [lng + dLng * Math.cos(angle), lat + dLat * Math.sin(angle)]
  })

  return { type: 'Polygon', coordinates: [[...ring, ring[0]!]] }
}

export function areaCollection(area: Area | undefined): FeatureCollection<Polygon> {
  if (!area) return { type: 'FeatureCollection', features: [] }

  const geometry =
    area.kind === 'box' ? boxPolygon(area.bbox) : circlePolygon(area.center, area.radius)
  const feature: Feature<Polygon> = { type: 'Feature', geometry, properties: {} }

  return { type: 'FeatureCollection', features: [feature] }
}
