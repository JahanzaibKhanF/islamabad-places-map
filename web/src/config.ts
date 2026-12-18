import type { Position } from './types'

export const MAP_STYLE_URL =
  import.meta.env.VITE_MAP_STYLE_URL || 'https://tiles.openfreemap.org/styles/liberty'

export const WMS_TILE_URL =
  'https://ows.terrestris.de/osm/service?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1' +
  '&LAYERS=SRTM30-Colored-Hillshade&STYLES=&FORMAT=image/png&TRANSPARENT=true' +
  '&SRS=EPSG:3857&BBOX={bbox-epsg-3857}&WIDTH=256&HEIGHT=256'

export const ISLAMABAD_CENTER: Position = [73.05, 33.7]

export const RADIUS_OPTIONS = [500, 1_000, 2_000, 5_000]
