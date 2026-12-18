# Islamabad Places Map

A full-stack map app for exploring Islamabad's sectors and places. It shows sector boundaries and
clustered place markers on an open-source vector map, and finds places with spatial queries
in PostGIS: inside a sector, inside a box you draw, or within a radius of a point.

## Features

- Sector polygons and clustered place markers with MapLibre GL
- Filter by category and by sector
- Draw a box on the map to find places inside it (`ST_Within`)
- Pick a point, or use your location, to find places within a radius (`ST_DWithin`)
- Add and edit places, with input checked by Zod on the server
- Export the places in the current view as GeoJSON
- Optional hillshade overlay from a public OGC WMS server
- One command starts the database, API and web app with Docker Compose

## Tech stack

| Layer    | Tools                                                |
| -------- | ---------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, MapLibre GL, Tailwind    |
| Backend  | Node.js, Express 5, Zod, node-postgres               |
| Database | PostgreSQL 16 with PostGIS 3.4                       |
| Data     | GeoJSON seed files imported with a setup script      |
| Quality  | Vitest, Testing Library, Supertest, ESLint, Prettier |
| Delivery | Docker Compose, nginx, GitHub Actions                |

## Quick start

You need Docker with Compose.

```bash
docker compose up --build
```

Then open http://localhost:8080. The API is also on http://localhost:3000.

If PostgreSQL already runs on your machine and port 5432 is taken, start with `DB_PORT=5433 docker compose up --build`. Port 3000 works the same way with `API_PORT`.

Compose starts four services in order: `db` (PostGIS), `db-setup` (creates the schema and loads the
seed data once), `api`, and `web` (nginx serving the built app and forwarding `/api` to the API).

## Local development

You need Node.js 22 or newer.

```bash
npm install
docker compose up -d db   # start only PostGIS
npm run db:setup          # create tables and load seed data
npm run dev               # API on :3000, web app on :5173
```

Open http://localhost:5173. Vite forwards `/api` requests to the API.

## Architecture

```mermaid
flowchart LR
  Browser["React + MapLibre GL"] -- "/api (JSON / GeoJSON)" --> Nginx["nginx"]
  Nginx --> API["Express REST API"]
  API -- "SQL with PostGIS functions" --> DB[("PostgreSQL + PostGIS")]
  Seed["db/seed/*.geojson"] -- "npm run db:setup" --> DB
```

The API returns GeoJSON built inside PostgreSQL with `ST_AsGeoJSON` and `json_agg`, so the map can
use responses directly as data sources. Each place gets its sector from a spatial join
(`ST_Within(place, sector)`), not from a stored column.

## API

| Method  | Path              | Description                           |
| ------- | ----------------- | ------------------------------------- |
| `GET`   | `/api/health`     | Health check                          |
| `GET`   | `/api/sectors`    | Sector polygons with a place count    |
| `GET`   | `/api/places`     | Places as a GeoJSON FeatureCollection |
| `GET`   | `/api/places/:id` | One place as a GeoJSON Feature        |
| `POST`  | `/api/places`     | Create a place                        |
| `PATCH` | `/api/places/:id` | Update some or all fields of a place  |

`GET /api/places` accepts these filters, which can be combined:

| Query      | Example                  | Meaning                                    |
| ---------- | ------------------------ | ------------------------------------------ |
| `category` | `park`                   | Only this category                         |
| `sector`   | `F-7`                    | Only places inside this sector             |
| `bbox`     | `73.0,33.68,73.06,33.72` | Inside a box: minLng,minLat,maxLng,maxLat  |
| `near`     | `73.056,33.72`           | Around a point: lng,lat                    |
| `radius`   | `1500`                   | Radius in meters for `near` (default 1000) |

```bash
curl "http://localhost:3000/api/places?near=73.056,33.7205&radius=1500"

curl -X POST http://localhost:3000/api/places \
  -H "Content-Type: application/json" \
  -d '{"name":"Example Park","category":"park","location":[73.05,33.71]}'
```

Invalid input returns `400` with the validation issues. Unknown places return `404`.

## Project structure

```text
api/
  src/
    places/        routes, Zod schemas and PostGIS repository for places
    sectors/       routes and repository for sectors
    lib/           geometry schemas, SQL parameter builder, error handling
    scripts/       database setup and seed import
    app.ts         Express app, built from injected repositories
    server.ts      entry point
  test/            route tests and PostGIS integration tests
web/
  src/
    api/           typed API client
    components/    map, filters, search area, place list and form
    hooks/         data loading and MapLibre interaction hooks
    lib/           geometry, query string, map layers and download helpers
  test/            component and helper tests
db/
  schema.sql       tables and spatial indexes
  seed/            sector and place GeoJSON
```

## Scripts

| Command             | What it does                             |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Run the API and web app with live reload |
| `npm run db:setup`  | Create the schema and load seed data     |
| `npm test`          | Run all tests                            |
| `npm run lint`      | Lint with ESLint                         |
| `npm run typecheck` | Type-check both packages                 |
| `npm run format`    | Format with Prettier                     |
| `npm run build`     | Build the API and web app                |

The PostGIS integration tests run when `DATABASE_URL` is set, as it is in CI. Without it, only
the tests that need no database run.

## Configuration

| Variable             | Used by | Default                                        |
| -------------------- | ------- | ---------------------------------------------- |
| `DATABASE_URL`       | API     | `postgres://maps:maps@localhost:5432/maps`     |
| `PORT`               | API     | `3000`                                         |
| `VITE_MAP_STYLE_URL` | Web     | `https://tiles.openfreemap.org/styles/liberty` |

The places, sectors and spatial search come from your own database and work without internet.
The base map style and the WMS overlay load from public servers. For an offline setup, point
`VITE_MAP_STYLE_URL` at a self-hosted style and tile server.

## About the data

The sector boundaries and place locations are simplified sample data made for this project.
Sectors are drawn as a regular grid and place coordinates are approximate, so they are good
for a demo but not for navigation.

## License

[MIT](LICENSE)
