CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS sectors (
  id   serial PRIMARY KEY,
  name text NOT NULL UNIQUE,
  geom geometry(Polygon, 4326) NOT NULL
);

CREATE TABLE IF NOT EXISTS places (
  id          serial PRIMARY KEY,
  name        text NOT NULL,
  category    text NOT NULL,
  description text NOT NULL DEFAULT '',
  geom        geometry(Point, 4326) NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS sectors_geom_idx ON sectors USING gist (geom);
CREATE INDEX IF NOT EXISTS places_geom_idx ON places USING gist (geom);
CREATE INDEX IF NOT EXISTS places_geog_idx ON places USING gist ((geom::geography));
CREATE INDEX IF NOT EXISTS places_category_idx ON places (category);
