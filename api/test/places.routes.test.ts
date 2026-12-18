import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from '../src/app.js'
import type { PlacesRepository } from '../src/places/places.repository.js'
import type { SectorsRepository } from '../src/sectors/sectors.repository.js'
import { faisalMosque } from './fixtures.js'

const places = {
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
} satisfies PlacesRepository

const sectors = { list: vi.fn() } satisfies SectorsRepository

const app = createApp({ places, sectors })

beforeEach(() => {
  vi.resetAllMocks()
})

describe('GET /api/places', () => {
  it('parses filters from the query string', async () => {
    places.list.mockResolvedValue({ type: 'FeatureCollection', features: [faisalMosque] })

    const res = await request(app).get('/api/places?category=landmark&bbox=73,33.6,73.1,33.8')

    expect(res.status).toBe(200)
    expect(res.body.features).toHaveLength(1)
    expect(places.list).toHaveBeenCalledWith({
      category: 'landmark',
      bbox: [73, 33.6, 73.1, 33.8],
      radius: 1000,
    })
  })

  it('rejects a malformed bounding box', async () => {
    const res = await request(app).get('/api/places?bbox=73,33.6')

    expect(res.status).toBe(400)
    expect(places.list).not.toHaveBeenCalled()
  })

  it('rejects an unknown category', async () => {
    const res = await request(app).get('/api/places?category=zoo')

    expect(res.status).toBe(400)
  })
})

describe('GET /api/places/:id', () => {
  it('returns the place', async () => {
    places.get.mockResolvedValue(faisalMosque)

    const res = await request(app).get('/api/places/1')

    expect(res.status).toBe(200)
    expect(res.body).toEqual(faisalMosque)
  })

  it('returns 404 when the place does not exist', async () => {
    places.get.mockResolvedValue(undefined)

    const res = await request(app).get('/api/places/99')

    expect(res.status).toBe(404)
  })
})

describe('POST /api/places', () => {
  it('creates a place from valid input', async () => {
    places.create.mockResolvedValue(faisalMosque)

    const res = await request(app)
      .post('/api/places')
      .send({ name: ' Faisal Mosque ', category: 'landmark', location: [73.0372, 33.7296] })

    expect(res.status).toBe(201)
    expect(places.create).toHaveBeenCalledWith({
      name: 'Faisal Mosque',
      category: 'landmark',
      description: '',
      location: [73.0372, 33.7296],
    })
  })

  it('rejects coordinates outside the valid range', async () => {
    const res = await request(app)
      .post('/api/places')
      .send({ name: 'Nowhere', category: 'park', location: [200, 33.7] })

    expect(res.status).toBe(400)
    expect(places.create).not.toHaveBeenCalled()
  })
})

describe('PATCH /api/places/:id', () => {
  it('rejects an empty update', async () => {
    const res = await request(app).patch('/api/places/1').send({})

    expect(res.status).toBe(400)
  })

  it('returns 404 when the place does not exist', async () => {
    places.update.mockResolvedValue(undefined)

    const res = await request(app).patch('/api/places/99').send({ name: 'New name' })

    expect(res.status).toBe(404)
  })
})

describe('unknown routes', () => {
  it('return 404 as JSON', async () => {
    const res = await request(app).get('/api/unknown')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Route not found' })
  })
})
