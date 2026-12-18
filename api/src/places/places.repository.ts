import type { Feature, FeatureCollection, Point } from 'geojson'
import type { Pool } from '../db.js'
import { SqlParams } from '../lib/sql.js'
import type { PlaceInput, PlaceQuery, PlaceUpdate } from './places.schema.js'

export interface PlaceProperties {
  id: number
  name: string
  category: string
  description: string
  sector: string | null
}

export type PlaceFeature = Feature<Point, PlaceProperties>
export type PlaceCollection = FeatureCollection<Point, PlaceProperties>

export interface PlacesRepository {
  list(query: PlaceQuery): Promise<PlaceCollection>
  get(id: number): Promise<PlaceFeature | undefined>
  create(input: PlaceInput): Promise<PlaceFeature>
  update(id: number, update: PlaceUpdate): Promise<PlaceFeature | undefined>
}

const PLACES_WITH_SECTOR = `
  SELECT p.id, p.name, p.category, p.description, s.name AS sector, p.geom
  FROM places p
  LEFT JOIN sectors s ON ST_Within(p.geom, s.geom)`

export function createPlacesRepository(pool: Pool): PlacesRepository {
  async function get(id: number): Promise<PlaceFeature | undefined> {
    const { rows } = await pool.query<{ feature: PlaceFeature }>(
      `SELECT ST_AsGeoJSON(t.*, 'geom', 6)::json AS feature
       FROM (${PLACES_WITH_SECTOR} WHERE p.id = $1) t`,
      [id],
    )
    return rows[0]?.feature
  }

  return {
    async list(query) {
      const params = new SqlParams()
      const conditions: string[] = []

      if (query.category) conditions.push(`p.category = ${params.add(query.category)}`)
      if (query.sector) conditions.push(`lower(s.name) = lower(${params.add(query.sector)})`)
      if (query.bbox) conditions.push(`ST_Within(p.geom, ${params.envelope(query.bbox)})`)
      if (query.near) {
        const center = params.point(query.near)
        conditions.push(
          `ST_DWithin(p.geom::geography, ${center}::geography, ${params.add(query.radius)})`,
        )
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
      const { rows } = await pool.query<{ collection: PlaceCollection }>(
        `SELECT json_build_object(
           'type', 'FeatureCollection',
           'features', COALESCE(json_agg(ST_AsGeoJSON(t.*, 'geom', 6)::json ORDER BY t.name), '[]')
         ) AS collection
         FROM (${PLACES_WITH_SECTOR} ${where}) t`,
        params.values,
      )
      return rows[0]!.collection
    },

    get,

    async create(input) {
      const params = new SqlParams()
      const { rows } = await pool.query<{ id: number }>(
        `INSERT INTO places (name, category, description, geom)
         VALUES (${params.add(input.name)}, ${params.add(input.category)},
                 ${params.add(input.description)}, ${params.point(input.location)})
         RETURNING id`,
        params.values,
      )
      return (await get(rows[0]!.id))!
    },

    async update(id, update) {
      const params = new SqlParams()
      const assignments = ['updated_at = now()']

      if (update.name !== undefined) assignments.push(`name = ${params.add(update.name)}`)
      if (update.category !== undefined)
        assignments.push(`category = ${params.add(update.category)}`)
      if (update.description !== undefined) {
        assignments.push(`description = ${params.add(update.description)}`)
      }
      if (update.location !== undefined) assignments.push(`geom = ${params.point(update.location)}`)

      const { rowCount } = await pool.query(
        `UPDATE places SET ${assignments.join(', ')} WHERE id = ${params.add(id)}`,
        params.values,
      )
      return rowCount ? get(id) : undefined
    },
  }
}
