import type { Delay, Flight } from '@/model/Flight'

import { z } from 'zod'
import { airportSchema, flightNumberSchema, flightDateSchema, utcDateTimeSchema } from '@/model/flightSchemas'

const airportDtoSchema = z.object({ value: airportSchema })
export const flightIdDtoSchema = z.object({
    flightNumber: z.object({ value: flightNumberSchema }),
    scheduledDepartureDate: flightDateSchema,
    departureAirport: airportDtoSchema,
})
const delayDtoSchema = z.object({
    id: z.uuid(),
    code: z.string().regex(/^[0-9]{2}$/),
    description: z.string().min(1),
    minutes: z.number().int().min(1).max(720),
    phase: z.enum(['DEPARTURE', 'ARRIVAL']),
})
export const flightFactsDtoSchema = z.object({
    id: flightIdDtoSchema,
    arrivalAirport: airportDtoSchema,
    aircraftRegistration: z.object({ value: z.string().min(1) }),
    scheduledDeparture: utcDateTimeSchema,
    scheduledArrival: utcDateTimeSchema,
    estimatedDeparture: utcDateTimeSchema,
    estimatedArrival: utcDateTimeSchema,
    actualDeparture: utcDateTimeSchema.nullable(),
    actualArrival: utcDateTimeSchema.nullable(),
    status: z.enum(['SCHEDULED', 'DEPARTED', 'LANDED']),
    finalLoadReceived: z.boolean(),
    delays: z.array(delayDtoSchema),
})
type DelayDto = z.infer<typeof delayDtoSchema>

function toDelay(dto: DelayDto): Delay {
    return {
        id: dto.id,
        code: dto.code,
        description: dto.description,
        minutes: dto.minutes,
        phase: dto.phase,
    }
}

export function toFlight(dto: z.infer<typeof flightFactsDtoSchema>): Flight {
    return {
        key: {
            number: dto.id.flightNumber.value,
            date: dto.id.scheduledDepartureDate,
            airport: dto.id.departureAirport.value,
        },
        arrivalAirport: dto.arrivalAirport.value,
        aircraftRegistration: dto.aircraftRegistration.value,
        scheduledDeparture: dto.scheduledDeparture,
        scheduledArrival: dto.scheduledArrival,
        estimatedDeparture: dto.estimatedDeparture,
        estimatedArrival: dto.estimatedArrival,
        actualDeparture: dto.actualDeparture,
        actualArrival: dto.actualArrival,
        status: dto.status,
        finalLoadReceived: dto.finalLoadReceived,
        delays: dto.delays.map(toDelay),
    }
}
