import express from 'express'
import { errorHandler, notFoundHandler } from './lib/errors.js'
import type { PlacesRepository } from './places/places.repository.js'
import { placesRouter } from './places/places.routes.js'
import type { SectorsRepository } from './sectors/sectors.repository.js'
import { sectorsRouter } from './sectors/sectors.routes.js'

export interface Repositories {
  places: PlacesRepository
  sectors: SectorsRepository
}

export function createApp({ places, sectors }: Repositories) {
  const app = express()

  app.use(express.json())
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
  })
  app.use('/api/places', placesRouter(places))
  app.use('/api/sectors', sectorsRouter(sectors))
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
