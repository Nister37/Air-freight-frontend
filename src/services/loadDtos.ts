import type { Blockage, FloorPlan, LoadPlan, Uld } from '@/model/Load'

import { z } from 'zod'
import { airportSchema, utcDateTimeSchema } from '@/model/flightSchemas'
import { flightIdDtoSchema } from './flightDtos'

const airportDtoSchema = z.object({ value: airportSchema })
const uldDtoSchema = z.object({
    uldCode: z.string().min(1),
    weight: z.number().finite().positive(),
    unit: z.enum(['KG', 'LB']),
    destination: airportDtoSchema,
    position: z.string().min(1).nullable(),
})
const loadCheckDtoSchema = z.object({
    kind: z.enum(['LATERAL_BALANCE', 'OFFLOADING', 'NOT_ALL_CARGO_LOADED']),
    severity: z.enum(['HARD', 'SOFT']),
    passed: z.boolean(),
    explanation: z.string(),
})
const floorPlanDtoSchema = z.object({
    rows: z.array(z.string().min(1)),
    nosePositions: z.array(z.string().min(1)),
    tailPositions: z.array(z.string().min(1)),
    positions: z.array(z.string().min(1)),
    doorPosition: z.string().min(1),
})
export const loadPlanDtoSchema = z.object({
    load: z.object({
        flightId: flightIdDtoSchema,
        aircraftRegistration: z.object({ value: z.string().min(1) }),
        destination: airportDtoSchema,
        loadingWindowOpensAt: utcDateTimeSchema,
        loadingWindowClosesAt: utcDateTimeSchema,
        finalised: z.boolean(),
        ulds: z.array(uldDtoSchema),
        checks: z.array(loadCheckDtoSchema),
    }),
    floorPlan: floorPlanDtoSchema,
    blockages: z.array(z.object({
        uldCode: z.string().min(1),
        position: z.string().min(1),
        blockers: z.array(z.object({ uldCode: z.string().min(1), position: z.string().min(1) })),
    })),
    loadingWindowOpen: z.boolean(),
})
type UldDto = z.infer<typeof uldDtoSchema>
type FloorPlanDto = z.infer<typeof floorPlanDtoSchema>
type LoadPlanDto = z.infer<typeof loadPlanDtoSchema>

// ---- Mapper: DTO → model ----
function toUld(dto: UldDto): Uld {
    return {
        code: dto.uldCode,
        weight: dto.weight,
        unit: dto.unit,
        destination: dto.destination.value,
        position: dto.position,
    }
}

function toFloorPlan(dto: FloorPlanDto): FloorPlan {
    return {
        noseSlots: dto.nosePositions,
        rows: dto.rows,
        tailSlots: dto.tailPositions,
        positions: dto.positions,
        doorPosition: dto.doorPosition,
    }
}

export function toLoadPlan(dto: LoadPlanDto): LoadPlan {
    const { load } = dto
    const ulds = load.ulds.map(toUld)
    const blockages: Blockage[] = dto.blockages
    return {
        flight: {
            number: load.flightId.flightNumber.value,
            date: load.flightId.scheduledDepartureDate,
            airport: load.flightId.departureAirport.value,
        },
        aircraft: load.aircraftRegistration.value,
        destination: load.destination.value,
        windowOpensAt: load.loadingWindowOpensAt,
        windowClosesAt: load.loadingWindowClosesAt,
        windowOpen: dto.loadingWindowOpen,
        finalised: load.finalised,
        ulds,
        placedUlds: ulds.filter((uld) => uld.position !== null),
        unplacedUlds: ulds.filter((uld) => uld.position === null),
        checks: load.checks,
        floorPlan: toFloorPlan(dto.floorPlan),
        blockages,
    }
}
