import type { MapMode } from '../types'

const HINTS: Partial<Record<MapMode, string>> = {
  drawBox: 'Drag on the map to draw a box',
  pickCenter: 'Click the map to search around that point',
  pickLocation: 'Click the map to set the place location',
}

export function MapHint({ mode }: { mode: MapMode }) {
  const hint = HINTS[mode]
  if (!hint) return null

  return (
    <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-slate-900/85 px-4 py-2 text-sm text-white shadow-lg">
      {hint}
    </div>
  )
}
