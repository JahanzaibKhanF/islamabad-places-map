import type { FeatureCollection } from 'geojson'
import type { ExpressionSpecification, Map as MapLibreMap } from 'maplibre-gl'
import { WMS_TILE_URL } from '../config'
import { CATEGORY_COLORS } from './categories'

const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] }

const categoryColor: ExpressionSpecification = [
  'to-color',
  ['coalesce', ['get', ['get', 'category'], ['literal', CATEGORY_COLORS]], '#64748b'],
]

export function addDataLayers(map: MapLibreMap) {
  map.addSource('wms', { type: 'raster', tiles: [WMS_TILE_URL], tileSize: 256 })
  map.addSource('sectors', { type: 'geojson', data: EMPTY })
  map.addSource('area', { type: 'geojson', data: EMPTY })
  map.addSource('highlight', { type: 'geojson', data: EMPTY })
  map.addSource('places', {
    type: 'geojson',
    data: EMPTY,
    cluster: true,
    clusterRadius: 40,
    clusterMaxZoom: 14,
  })

  map.addLayer({
    id: 'wms',
    type: 'raster',
    source: 'wms',
    layout: { visibility: 'none' },
    paint: { 'raster-opacity': 0.5 },
  })
  map.addLayer({
    id: 'sectors-fill',
    type: 'fill',
    source: 'sectors',
    paint: { 'fill-color': '#0ea5e9', 'fill-opacity': 0.08 },
  })
  map.addLayer({
    id: 'sectors-line',
    type: 'line',
    source: 'sectors',
    paint: { 'line-color': '#0284c7', 'line-width': 1 },
  })
  map.addLayer({
    id: 'sectors-label',
    type: 'symbol',
    source: 'sectors',
    layout: { 'text-field': ['get', 'name'], 'text-size': 12 },
    paint: { 'text-color': '#0369a1', 'text-halo-color': '#ffffff', 'text-halo-width': 1 },
  })
  map.addLayer({
    id: 'area-fill',
    type: 'fill',
    source: 'area',
    paint: { 'fill-color': '#f59e0b', 'fill-opacity': 0.15 },
  })
  map.addLayer({
    id: 'area-line',
    type: 'line',
    source: 'area',
    paint: { 'line-color': '#d97706', 'line-width': 2, 'line-dasharray': [2, 1] },
  })
  map.addLayer({
    id: 'clusters',
    type: 'circle',
    source: 'places',
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': '#0f172a',
      'circle-radius': ['step', ['get', 'point_count'], 14, 5, 18, 10, 22],
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 2,
    },
  })
  map.addLayer({
    id: 'cluster-count',
    type: 'symbol',
    source: 'places',
    filter: ['has', 'point_count'],
    layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 12 },
    paint: { 'text-color': '#ffffff' },
  })
  map.addLayer({
    id: 'places',
    type: 'circle',
    source: 'places',
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': categoryColor,
      'circle-radius': 7,
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 2,
    },
  })
  map.addLayer({
    id: 'highlight',
    type: 'circle',
    source: 'highlight',
    paint: {
      'circle-radius': 12,
      'circle-color': 'transparent',
      'circle-stroke-color': '#f59e0b',
      'circle-stroke-width': 3,
    },
  })
}
