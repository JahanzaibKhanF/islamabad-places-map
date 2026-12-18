import { readFile } from 'node:fs/promises'
import type { FeatureCollection, Point, Polygon } from 'geojson'
import { loadConfig } from '../config.js'
import { createPool, type Pool } from '../db.js'

const dbDir = new URL('../../../db/', import.meta.url)

async function readGeoJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(new URL(`seed/${file}`, dbDir), 'utf8')) as T
}

async function seedSectors(pool: Pool) {
  const sectors = await readGeoJson<FeatureCollection<Polygon, { name: string }>>('sectors.geojson')
  for (const { properties, geometry } of sectors.features) {
    await pool.query(
      `INSERT INTO sectors (name, geom) VALUES ($1, ST_GeomFromGeoJSON($2))
       ON CONFLICT (name) DO UPDATE SET geom = EXCLUDED.geom`,
      [properties.name, JSON.stringify(geometry)],
    )
  }
  console.log(`Sectors: ${sectors.features.length} upserted`)
}

async function seedPlaces(pool: Pool) {
  const { rows } = await pool.query<{ count: number }>('SELECT count(*)::int AS count FROM places')
  if (rows[0]!.count > 0) {
    console.log('Places: already seeded, skipped')
    return
  }

  type SeedPlace = { name: string; category: string; description: string }
  const places = await readGeoJson<FeatureCollection<Point, SeedPlace>>('places.geojson')
  for (const { properties, geometry } of places.features) {
    await pool.query(
      `INSERT INTO places (name, category, description, geom)
       VALUES ($1, $2, $3, ST_GeomFromGeoJSON($4))`,
      [properties.name, properties.category, properties.description, JSON.stringify(geometry)],
    )
  }
  console.log(`Places: ${places.features.length} inserted`)
}

const pool = createPool(loadConfig().databaseUrl)
try {
  await pool.query(await readFile(new URL('schema.sql', dbDir), 'utf8'))
  await seedSectors(pool)
  await seedPlaces(pool)
} finally {
  await pool.end()
}
