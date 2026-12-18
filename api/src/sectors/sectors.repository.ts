import type { FeatureCollection, Polygon } from 'geojson'
import type { Pool } from '../db.js'

export interface SectorProperties {
  id: number
  name: string
  placeCount: number
}

export type SectorCollection = FeatureCollection<Polygon, SectorProperties>

export interface SectorsRepository {
  list(): Promise<SectorCollection>
}

export function createSectorsRepository(pool: Pool): SectorsRepository {
  return {
    async list() {
      const { rows } = await pool.query<{ collection: SectorCollection }>(
        `SELECT json_build_object(
           'type', 'FeatureCollection',
           'features', COALESCE(json_agg(ST_AsGeoJSON(t.*, 'geom', 6)::json ORDER BY t.name), '[]')
         ) AS collection
         FROM (
           SELECT s.id, s.name, s.geom,
                  (SELECT count(*)::int FROM places p WHERE ST_Within(p.geom, s.geom)) AS "placeCount"
           FROM sectors s
         ) t`,
      )
      return rows[0]!.collection
    },
  }
}
