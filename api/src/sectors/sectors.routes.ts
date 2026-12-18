import { Router } from 'express'
import type { SectorsRepository } from './sectors.repository.js'

export function sectorsRouter(sectors: SectorsRepository): Router {
  const router = Router()

  router.get('/', async (_req, res) => {
    res.json(await sectors.list())
  })

  return router
}
