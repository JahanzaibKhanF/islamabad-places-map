import { useCallback, useMemo, useState } from 'react'
import { api } from './api/client'
import { AreaPanel } from './components/AreaPanel'
import { FilterPanel } from './components/FilterPanel'
import { MapHint } from './components/MapHint'
import { MapView } from './components/MapView'
import { PlaceForm, type PlaceDraft } from './components/PlaceForm'
import { PlaceList } from './components/PlaceList'
import { Section } from './components/Section'
import { useApi } from './hooks/useApi'
import { downloadGeoJson } from './lib/download'
import type {
  BBox,
  MapMode,
  PlaceCollection,
  PlaceFeature,
  PlaceFilters,
  PlaceInput,
  Position,
  SectorCollection,
} from './types'

const EMPTY_PLACES: PlaceCollection = { type: 'FeatureCollection', features: [] }
const EMPTY_SECTORS: SectorCollection = { type: 'FeatureCollection', features: [] }
const NEW_PLACE: PlaceDraft = { name: '', category: 'landmark', description: '' }

export function App() {
  const [filters, setFilters] = useState<PlaceFilters>({})
  const [mode, setMode] = useState<MapMode>('browse')
  const [radius, setRadius] = useState(1_000)
  const [selectedId, setSelectedId] = useState<number>()
  const [draft, setDraft] = useState<PlaceDraft>()
  const [notice, setNotice] = useState<string>()
  const [showWms, setShowWms] = useState(false)

  const loadPlaces = useCallback((signal: AbortSignal) => api.places(filters, signal), [filters])
  const places = useApi(loadPlaces, EMPTY_PLACES)
  const sectors = useApi(api.sectors, EMPTY_SECTORS)

  const sectorNames = useMemo(
    () =>
      sectors.data.features
        .map((sector) => sector.properties.name)
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    [sectors.data],
  )
  const selected = places.data.features.find((place) => place.properties.id === selectedId)
  const highlight = draft ? draft.location : (selected?.geometry.coordinates as Position)

  const searchAround = useCallback(
    (center: Position) => {
      setFilters((current) => ({ ...current, area: { kind: 'radius', center, radius } }))
      setMode('browse')
    },
    [radius],
  )

  const handlePickPoint = useCallback(
    (position: Position) => {
      if (mode === 'pickLocation') {
        setDraft((current) => current && { ...current, location: position })
        setMode('browse')
      } else {
        searchAround(position)
      }
    },
    [mode, searchAround],
  )

  const handleDrawBox = useCallback((bbox: BBox) => {
    setFilters((current) => ({ ...current, area: { kind: 'box', bbox } }))
    setMode('browse')
  }, [])

  const changeRadius = (value: number) => {
    setRadius(value)
    setFilters((current) =>
      current.area?.kind === 'radius'
        ? { ...current, area: { ...current.area, radius: value } }
        : current,
    )
  }

  const useMyLocation = () => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => searchAround([coords.longitude, coords.latitude]),
      () => setNotice('Your location is not available. Try "Pick a point" instead.'),
    )
  }

  const startEditing = (place: PlaceFeature) => {
    const { id, name, category, description } = place.properties
    setDraft({ id, name, category, description, location: place.geometry.coordinates as Position })
  }

  const stopEditing = () => {
    setDraft(undefined)
    setNotice(undefined)
    setMode('browse')
  }

  const savePlace = async (input: PlaceInput) => {
    try {
      const saved = draft?.id
        ? await api.updatePlace(draft.id, input)
        : await api.createPlace(input)
      stopEditing()
      setSelectedId(saved.properties.id)
      places.reload()
      sectors.reload()
    } catch (error) {
      setNotice(error instanceof Error ? error.message : String(error))
    }
  }

  const loadError = places.error ?? sectors.error

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800">
      <aside className="flex w-96 shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white">
        <header className="border-b border-slate-200 px-5 py-4">
          <h1 className="text-lg font-semibold text-slate-900">Islamabad Places Map</h1>
          <p className="text-sm text-slate-500">Explore sectors and places with spatial search.</p>
        </header>

        {loadError && (
          <p className="bg-red-50 px-5 py-3 text-sm text-red-700">
            Could not load map data. Is the API running?
          </p>
        )}

        {draft ? (
          <div className="px-5 py-4">
            <PlaceForm
              key={draft.id ?? 'new'}
              draft={draft}
              picking={mode === 'pickLocation'}
              error={notice}
              onPickLocation={() => setMode(mode === 'pickLocation' ? 'browse' : 'pickLocation')}
              onSubmit={savePlace}
              onCancel={stopEditing}
            />
          </div>
        ) : (
          <>
            <Section title="Filters">
              <FilterPanel
                category={filters.category}
                sector={filters.sector}
                sectorNames={sectorNames}
                onCategoryChange={(category) => setFilters({ ...filters, category })}
                onSectorChange={(sector) => setFilters({ ...filters, sector })}
              />
            </Section>

            <Section title="Search area">
              <AreaPanel
                area={filters.area}
                mode={mode}
                radius={radius}
                onModeChange={setMode}
                onRadiusChange={changeRadius}
                onUseMyLocation={useMyLocation}
                onClear={() => setFilters({ ...filters, area: undefined })}
              />
              {notice && <p className="text-sm text-amber-700">{notice}</p>}
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={showWms}
                  onChange={(event) => setShowWms(event.target.checked)}
                />
                Show hillshade (WMS layer)
              </label>
            </Section>

            <Section
              title={`${places.data.features.length} places`}
              action={
                <div className="flex gap-3">
                  <button
                    type="button"
                    className="link"
                    onClick={() => downloadGeoJson(places.data, 'islamabad-places.geojson')}
                  >
                    Export GeoJSON
                  </button>
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      setDraft(NEW_PLACE)
                      setMode('pickLocation')
                    }}
                  >
                    Add place
                  </button>
                </div>
              }
            >
              <PlaceList
                places={places.data.features}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onEdit={startEditing}
              />
            </Section>
          </>
        )}
      </aside>

      <main className="relative flex-1">
        <MapView
          sectors={sectors.data}
          places={places.data}
          area={filters.area}
          highlight={highlight}
          mode={mode}
          showWms={showWms}
          onSelectPlace={setSelectedId}
          onPickPoint={handlePickPoint}
          onDrawBox={handleDrawBox}
        />
        <MapHint mode={mode} />
      </main>
    </div>
  )
}
