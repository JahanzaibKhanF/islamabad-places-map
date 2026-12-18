import type { Point } from 'geojson'
import type { GeoJSONSource, LngLatLike, Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl'
import { useEffect } from 'react'
import type { MapMode, Position } from '../types'

interface ClickHandlers {
  onSelectPlace: (id: number) => void
  onPickPoint: (position: Position) => void
}

export function useMapClicks(
  map: MapLibreMap | undefined,
  mode: MapMode,
  { onSelectPlace, onPickPoint }: ClickHandlers,
) {
  useEffect(() => {
    if (!map) return

    const picking = mode === 'pickCenter' || mode === 'pickLocation'
    map.getCanvas().style.cursor = mode === 'browse' ? '' : 'crosshair'

    const handleClick = async (event: MapMouseEvent) => {
      if (picking) {
        onPickPoint([event.lngLat.lng, event.lngLat.lat])
        return
      }
      if (mode !== 'browse') return

      const [feature] = map.queryRenderedFeatures(event.point, { layers: ['clusters', 'places'] })
      if (!feature) return

      if (feature.layer.id === 'places') {
        onSelectPlace(Number(feature.properties.id))
        return
      }

      const source = map.getSource<GeoJSONSource>('places')
      const zoom = await source?.getClusterExpansionZoom(feature.properties.cluster_id)
      map.easeTo({ center: (feature.geometry as Point).coordinates as LngLatLike, zoom })
    }

    map.on('click', handleClick)
    return () => {
      map.off('click', handleClick)
    }
  }, [map, mode, onSelectPlace, onPickPoint])
}
