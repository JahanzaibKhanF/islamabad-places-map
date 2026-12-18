import { RADIUS_OPTIONS } from '../config'
import type { Area, MapMode } from '../types'

interface AreaPanelProps {
  area?: Area
  mode: MapMode
  radius: number
  onModeChange: (mode: MapMode) => void
  onRadiusChange: (radius: number) => void
  onUseMyLocation: () => void
  onClear: () => void
}

function formatRadius(meters: number): string {
  return meters >= 1_000 ? `${meters / 1_000} km` : `${meters} m`
}

export function AreaPanel({
  area,
  mode,
  radius,
  onModeChange,
  onRadiusChange,
  onUseMyLocation,
  onClear,
}: AreaPanelProps) {
  const toggle = (target: MapMode) => onModeChange(mode === target ? 'browse' : target)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn"
          aria-pressed={mode === 'drawBox'}
          onClick={() => toggle('drawBox')}
        >
          Draw a box
        </button>
        <button
          type="button"
          className="btn"
          aria-pressed={mode === 'pickCenter'}
          onClick={() => toggle('pickCenter')}
        >
          Pick a point
        </button>
        <button type="button" className="btn" onClick={onUseMyLocation}>
          Near me
        </button>
      </div>
      <div className="flex items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Radius
          <select
            className="rounded-md border border-slate-300 px-2 py-1"
            value={radius}
            onChange={(event) => onRadiusChange(Number(event.target.value))}
          >
            {RADIUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {formatRadius(option)}
              </option>
            ))}
          </select>
        </label>
        {area && (
          <button type="button" className="link" onClick={onClear}>
            Clear area
          </button>
        )}
      </div>
    </div>
  )
}
