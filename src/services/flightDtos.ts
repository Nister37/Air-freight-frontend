import type { Delay, Flight, FlightStatus } from '@/model/Flight'

interface CodeDto {
    value: string
}

interface FlightIdDto {
    flightNumber: CodeDto
    scheduledDepartureDate: string
    departureAirport: CodeDto
}

interface DelayDto {
    id: string
    code: string
    description: string
    minutes: number
    phase: 'DEPARTURE' | 'ARRIVAL'
}

export interface FlightFactsDto {
    id: FlightIdDto
    arrivalAirport: CodeDto
    aircraftRegistration: CodeDto
    scheduledDeparture: string
    scheduledArrival: string
    estimatedDeparture: string
    estimatedArrival: string
    actualDeparture: string | null
    actualArrival: string | null
    status: FlightStatus
    finalLoadReceived: boolean
    delays: DelayDto[]
}

function toDelay(dto: DelayDto): Delay {
    return {
        id: dto.id,
        code: dto.code,
        description: dto.description,
        minutes: dto.minutes,
        phase: dto.phase,
    }
}

export function toFlight(dto: FlightFactsDto): Flight {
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
