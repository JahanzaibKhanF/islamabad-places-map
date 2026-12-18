import type { Feature, FeatureCollection, Point, Polygon } from 'geojson'

export const CATEGORIES = [
  'landmark',
  'park',
  'market',
  'mall',
  'hospital',
  'university',
  'office',
] as const

export type Category = (typeof CATEGORIES)[number]

export type Position = [lng: number, lat: number]
export type BBox = [minLng: number, minLat: number, maxLng: number, maxLat: number]

export interface PlaceProperties {
  id: number
  name: string
  category: Category
  description: string
  sector: string | null
}

export type PlaceFeature = Feature<Point, PlaceProperties>
export type PlaceCollection = FeatureCollection<Point, PlaceProperties>

export interface SectorProperties {
  id: number
  name: string
  placeCount: number
}

export type SectorCollection = FeatureCollection<Polygon, SectorProperties>

export type Area =
  { kind: 'box'; bbox: BBox } | { kind: 'radius'; center: Position; radius: number }

export interface PlaceFilters {
  category?: Category
  sector?: string
  area?: Area
}

export interface PlaceInput {
  name: string
  category: Category
  description: string
  location: Position
}

export type MapMode = 'browse' | 'drawBox' | 'pickCenter' | 'pickLocation'
