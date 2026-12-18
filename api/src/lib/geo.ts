import { z } from 'zod'

export type Position = [lng: number, lat: number]
export type BBox = [minLng: number, minLat: number, maxLng: number, maxLat: number]

const lng = z.number().min(-180).max(180)
const lat = z.number().min(-90).max(90)
const numberList = z.string().transform((value) => value.split(',').map(Number))

export const positionSchema = z.tuple([lng, lat])
export const bboxSchema = z.tuple([lng, lat, lng, lat])

export const positionParamSchema = numberList.pipe(positionSchema)
export const bboxParamSchema = numberList.pipe(bboxSchema)
