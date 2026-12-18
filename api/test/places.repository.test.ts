import { afterAll, describe, expect, it } from 'vitest'
import { createPool } from '../src/db.js'
import { createPlacesRepository } from '../src/places/places.repository.js'

const databaseUrl = process.env.DATABASE_URL

describe.runIf(databaseUrl)('places repository (PostGIS)', () => {
  const pool = createPool(databaseUrl!)
  const places = createPlacesRepository(pool)
  const createdIds: number[] = []

  afterAll(async () => {
    await pool.query('DELETE FROM places WHERE id = ANY($1)', [createdIds])
    await pool.end()
  })

  async function createTestPlace(location: [number, number]) {
    const place = await places.create({
      name: `Test place ${Date.now()}`,
      category: 'park',
      description: 'Created by a test',
      location,
    })
    createdIds.push(place.properties.id)
    return place
  }

  const names = (collection: { features: { properties: { name: string } }[] }) =>
    collection.features.map((feature) => feature.properties.name)

  it('assigns the sector that contains the point', async () => {
    const place = await createTestPlace([73.056, 33.7205])

    expect(place.properties.sector).toBe('F-7')
  })

  it('finds places within a radius', async () => {
    const place = await createTestPlace([73.03, 33.69])

    const nearby = await places.list({ near: [73.031, 33.69], radius: 200 })
    const farAway = await places.list({ near: [73.2, 33.69], radius: 200 })

    expect(names(nearby)).toContain(place.properties.name)
    expect(names(farAway)).not.toContain(place.properties.name)
  })

  it('finds places inside a bounding box', async () => {
    const place = await createTestPlace([73.0, 33.66])

    const inside = await places.list({ bbox: [72.99, 33.65, 73.01, 33.67], radius: 1000 })
    const outside = await places.list({ bbox: [73.1, 33.65, 73.2, 33.67], radius: 1000 })

    expect(names(inside)).toContain(place.properties.name)
    expect(names(outside)).not.toContain(place.properties.name)
  })

  it('updates only the given fields', async () => {
    const place = await createTestPlace([73.05, 33.71])

    const updated = await places.update(place.properties.id, { name: 'Renamed test place' })

    expect(updated?.properties).toMatchObject({
      name: 'Renamed test place',
      category: 'park',
      description: 'Created by a test',
    })
  })
})
