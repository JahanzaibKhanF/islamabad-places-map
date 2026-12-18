import type { BBox, Position } from './geo.js'

export class SqlParams {
  readonly values: unknown[] = []

  add(value: unknown): string {
    this.values.push(value)
    return `$${this.values.length}`
  }

  point([lng, lat]: Position): string {
    return `ST_SetSRID(ST_MakePoint(${this.add(lng)}, ${this.add(lat)}), 4326)`
  }

  envelope(bbox: BBox): string {
    return `ST_MakeEnvelope(${bbox.map((value) => this.add(value)).join(', ')}, 4326)`
  }
}
