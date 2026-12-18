import type { GeoJSON } from 'geojson'
import type { GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl'
import { useEffect } from 'react'

export function useMapSource(map: MapLibreMap | undefined, sourceId: string, data: GeoJSON) {
  useEffect(() => {
    map?.getSource<GeoJSONSource>(sourceId)?.setData(data)
  }, [map, sourceId, data])
}
