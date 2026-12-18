import type { GeoJSONSource, Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl'
import { useEffect } from 'react'
import { areaCollection, boxFromCorners } from '../lib/geometry'
import type { BBox, Position } from '../types'

const toPosition = (event: MapMouseEvent): Position => [event.lngLat.lng, event.lngLat.lat]

export function useBoxDraw(
  map: MapLibreMap | undefined,
  active: boolean,
  onDraw: (bbox: BBox) => void,
) {
  useEffect(() => {
    if (!map || !active) return

    const preview = map.getSource<GeoJSONSource>('area')
    let start: Position | undefined

    const handleDown = (event: MapMouseEvent) => {
      start = toPosition(event)
    }
    const handleMove = (event: MapMouseEvent) => {
      if (!start) return
      preview?.setData(
        areaCollection({ kind: 'box', bbox: boxFromCorners(start, toPosition(event)) }),
      )
    }
    const handleUp = (event: MapMouseEvent) => {
      if (!start) return
      onDraw(boxFromCorners(start, toPosition(event)))
      start = undefined
    }

    map.dragPan.disable()
    map.on('mousedown', handleDown)
    map.on('mousemove', handleMove)
    map.on('mouseup', handleUp)

    return () => {
      map.dragPan.enable()
      map.off('mousedown', handleDown)
      map.off('mousemove', handleMove)
      map.off('mouseup', handleUp)
    }
  }, [map, active, onDraw])
}
