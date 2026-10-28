import type { Blockage, CheckKind, FloorPlan, LoadPlan, Severity, Uld, WeightUnit } from '../types/Load'

// ---- DTOs: exactly the backend JSON ----
interface CodeDto {
    value: string
}

interface FlightIdDto {
    flightNumber: CodeDto
    scheduledDepartureDate: string
    departureAirport: CodeDto
}

interface UldDto {
    uldCode: string
    weight: number
    unit: WeightUnit
    destination: CodeDto
    position: string | null
}

interface LoadCheckDto {
    kind: CheckKind
    severity: Severity
    passed: boolean
    explanation: string
}

export interface LoadFactsDto {
    flightId: FlightIdDto
    aircraftRegistration: CodeDto
    destination: CodeDto
    loadingWindowOpensAt: string
    loadingWindowClosesAt: string
    finalised: boolean
    ulds: UldDto[]
    checks: LoadCheckDto[]
}

interface FloorPlanDto {
    rows: string[]
    nosePositions: string[]
    tailPositions: string[]
    positions: string[]
    doorPosition: string
}

interface BlockageDto {
    uldCode: string
    position: string
    blockers: { uldCode: string; position: string }[]
}

export interface LoadPlanDto {
    load: LoadFactsDto
    floorPlan: FloorPlanDto
    blockages: BlockageDto[]
    loadingWindowOpen: boolean
}

// ---- Mapper: DTO → model ----
function toUld(dto: UldDto): Uld {
    return {
        code: dto.uldCode,
        weight: Number(dto.weight),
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
