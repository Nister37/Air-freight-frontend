import { z } from 'zod'

export const airportSchema = z.string().regex(/^[A-Z]{3}$/)
export const flightNumberSchema = z.string().regex(/^[A-Z0-9]{2}[0-9]{1,4}[A-Z]?$/)
export const flightDateSchema = z.iso.date()
// The backend sends LocalDateTime values in UTC without a Z suffix.
export const utcDateTimeSchema = z.iso.datetime({ local: true }).refine(
    (value) => !value.endsWith('Z'), 'Expected a UTC time without a zone suffix.',
)
