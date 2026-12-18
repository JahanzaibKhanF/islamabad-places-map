import type { PlaceFeature } from '../src/places/places.repository.js'

export const faisalMosque: PlaceFeature = {
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [73.0372, 33.7296] },
  properties: {
    id: 1,
    name: 'Faisal Mosque',
    category: 'landmark',
    description: 'National mosque.',
    sector: 'E-8',
  },
}
