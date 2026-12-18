import { createApp } from './app.js'
import { loadConfig } from './config.js'
import { createPool } from './db.js'
import { createPlacesRepository } from './places/places.repository.js'
import { createSectorsRepository } from './sectors/sectors.repository.js'

const config = loadConfig()
const pool = createPool(config.databaseUrl)

const app = createApp({
  places: createPlacesRepository(pool),
  sectors: createSectorsRepository(pool),
})

const server = app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`)
})

process.on('SIGTERM', () => {
  server.close(() => void pool.end())
})
