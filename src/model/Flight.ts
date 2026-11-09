export interface FlightKey {
    number: string
    date: string
    airport: string
}

export type FlightStatus = 'SCHEDULED' | 'DEPARTED' | 'LANDED'
export type DelayPhase = 'DEPARTURE' | 'ARRIVAL'

export interface Delay {
    id: string
    code: string
    description: string
    minutes: number
    phase: DelayPhase
}

export interface Flight {
    key: FlightKey
    arrivalAirport: string
    aircraftRegistration: string
    scheduledDeparture: string
    scheduledArrival: string
    estimatedDeparture: string
    estimatedArrival: string
    actualDeparture: string | null
    actualArrival: string | null
    status: FlightStatus
    finalLoadReceived: boolean
    delays: Delay[]
}

export interface FlightSearch {
    date?: string
    allDates?: boolean
    number?: string
    departureAirport?: string
    arrivalAirport?: string
    status?: FlightStatus
}

export interface DelayInput {
    phase: DelayPhase
    code: string
    minutes: number
    description: string
}

export interface DelayCorrection {
    minutes: number
    description: string
}

export const STATUS_LABELS: Record<FlightStatus, string> = {
    SCHEDULED: 'Scheduled',
    DEPARTED: 'Departed',
    LANDED: 'Landed',
}

export const PHASE_LABELS: Record<DelayPhase, string> = {
    DEPARTURE: 'Departure',
    ARRIVAL: 'Arrival',
}

export function flightPath({ number, date, airport }: FlightKey) {
    return `/flights/${encodeURIComponent(number)}/${encodeURIComponent(date)}/${encodeURIComponent(airport)}`
}

export function loadPath(key: FlightKey) {
    return `${flightPath(key)}/load`
}

export function delayEditBlockedReason(flight: Flight, phase: DelayPhase, isFlightPlanner: boolean) {
    if (!isFlightPlanner) return 'Read-only: only flight planners can change delays.'
    if (phase === 'DEPARTURE' && flight.status !== 'SCHEDULED') {
        return 'Departure delays cannot change after departure.'
    }
    if (phase === 'ARRIVAL' && flight.status === 'LANDED') {
        return 'Arrival delays cannot change after landing.'
    }
    return undefined
}

export function departureBlockedReason(flight: Flight, isFlightPlanner: boolean) {
    if (!isFlightPlanner) return 'Read-only: only flight planners can record departure.'
    if (flight.status !== 'SCHEDULED') return 'Departure has already been recorded.'
    if (!flight.finalLoadReceived) return 'The final load must be received before departure.'
    return undefined
}

export function arrivalBlockedReason(flight: Flight, isFlightPlanner: boolean) {
    if (!isFlightPlanner) return 'Read-only: only flight planners can record arrival.'
    if (flight.status === 'SCHEDULED') return 'Record departure before arrival.'
    if (flight.status === 'LANDED') return 'Arrival has already been recorded.'
    return undefined
}
