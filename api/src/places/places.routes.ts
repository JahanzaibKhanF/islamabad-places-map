import { Router } from 'express'
import { NotFoundError } from '../lib/errors.js'
import type { PlacesRepository } from './places.repository.js'
import {
  placeIdSchema,
  placeInputSchema,
  placeQuerySchema,
  placeUpdateSchema,
} from './places.schema.js'

export function placesRouter(places: PlacesRepository): Router {
  const router = Router()

  router.get('/', async (req, res) => {
    res.json(await places.list(placeQuerySchema.parse(req.query)))
  })

  router.get('/:id', async (req, res) => {
    const place = await places.get(placeIdSchema.parse(req.params.id))
    if (!place) throw new NotFoundError('Place')
    res.json(place)
  })

  router.post('/', async (req, res) => {
    res.status(201).json(await places.create(placeInputSchema.parse(req.body)))
  })

  router.patch('/:id', async (req, res) => {
    const id = placeIdSchema.parse(req.params.id)
    const place = await places.update(id, placeUpdateSchema.parse(req.body))
    if (!place) throw new NotFoundError('Place')
    res.json(place)
  })

  return router
}
