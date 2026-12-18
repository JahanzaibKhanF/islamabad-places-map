import { z } from 'zod'
import { bboxParamSchema, positionParamSchema, positionSchema } from '../lib/geo.js'

export const CATEGORIES = [
  'landmark',
  'park',
  'market',
  'mall',
  'hospital',
  'university',
  'office',
] as const

const categorySchema = z.enum(CATEGORIES)

const placeFields = {
  name: z.string().trim().min(1).max(120),
  category: categorySchema,
  description: z.string().trim().max(500),
  location: positionSchema,
}

export const placeIdSchema = z.coerce.number().int().positive()

export const placeInputSchema = z.object({
  ...placeFields,
  description: placeFields.description.default(''),
})

export const placeUpdateSchema = z
  .object(placeFields)
  .partial()
  .refine((update) => Object.keys(update).length > 0, 'Nothing to update')

export const placeQuerySchema = z.object({
  category: categorySchema.optional(),
  sector: z.string().trim().min(1).optional(),
  bbox: bboxParamSchema.optional(),
  near: positionParamSchema.optional(),
  radius: z.coerce.number().positive().max(50_000).default(1_000),
})

export type PlaceInput = z.infer<typeof placeInputSchema>
export type PlaceUpdate = z.infer<typeof placeUpdateSchema>
export type PlaceQuery = z.infer<typeof placeQuerySchema>
