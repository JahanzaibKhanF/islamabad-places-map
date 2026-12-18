import type { FeatureCollection, Point } from 'geojson'
import { Map as MapLibreMap, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ISLAMABAD_CENTER, MAP_STYLE_URL } from '../config'
import { useBoxDraw } from '../hooks/useBoxDraw'
import { useMapClicks } from '../hooks/useMapClicks'
import { useMapSource } from '../hooks/useMapSource'
import { areaCollection } from '../lib/geometry'
import { addDataLayers } from '../lib/map-layers'
import type { Area, BBox, MapMode, PlaceCollection, Position, SectorCollection } from '../types'

setWorkerUrl(workerUrl)

interface MapViewProps {
  sectors: SectorCollection
  places: PlaceCollection
  area?: Area
  highlight?: Position
  mode: MapMode
  showWms: boolean
  onSelectPlace: (id: number) => void
  onPickPoint: (position: Position) => void
  onDrawBox: (bbox: BBox) => void
}

export function MapView({
  sectors,
  places,
  area,
  highlight,
  mode,
  showWms,
  onSelectPlace,
  onPickPoint,
  onDrawBox,
}: MapViewProps) {
  const container = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<MapLibreMap>()

  useEffect(() => {
    const instance = new MapLibreMap({
      container: container.current!,
      style: MAP_STYLE_URL,
      center: ISLAMABAD_CENTER,
      zoom: 11.5,
    })
    instance.addControl(new NavigationControl(), 'top-right')
    instance.on('load', () => {
      addDataLayers(instance)
      setMap(instance)
    })
    return () => instance.remove()
  }, [])

  const areaData = useMemo(() => areaCollection(area), [area])
  const highlightData = useMemo<FeatureCollection<Point>>(
    () => ({
      type: 'FeatureCollection',
      features: highlight
        ? [{ type: 'Feature', geometry: { type: 'Point', coordinates: highlight }, properties: {} }]
        : [],
    }),
    [highlight],
  )

  useMapSource(map, 'sectors', sectors)
  useMapSource(map, 'places', places)
  useMapSource(map, 'area', areaData)
  useMapSource(map, 'highlight', highlightData)
  useMapClicks(map, mode, { onSelectPlace, onPickPoint })
  useBoxDraw(map, mode === 'drawBox', onDrawBox)

  useEffect(() => {
    map?.setLayoutProperty('wms', 'visibility', showWms ? 'visible' : 'none')
  }, [map, showWms])

  return <div ref={container} className="h-full w-full" aria-label="Map of Islamabad" />
}
