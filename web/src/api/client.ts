import { placesQueryString } from '../lib/query'
import type {
  PlaceCollection,
  PlaceFeature,
  PlaceFilters,
  PlaceInput,
  SectorCollection,
} from '../types'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string }
    throw new Error(body.error ?? `Request failed with status ${response.status}`)
  }
  return (await response.json()) as T
}

export const api = {
  places: (filters: PlaceFilters, signal?: AbortSignal) =>
    request<PlaceCollection>(`/places${placesQueryString(filters)}`, { signal }),

  sectors: () => request<SectorCollection>('/sectors'),

  createPlace: (input: PlaceInput) =>
    request<PlaceFeature>('/places', { method: 'POST', body: JSON.stringify(input) }),

  updatePlace: (id: number, input: PlaceInput) =>
    request<PlaceFeature>(`/places/${id}`, { method: 'PATCH', body: JSON.stringify(input) }),
}
