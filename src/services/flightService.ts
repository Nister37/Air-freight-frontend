import { backend } from '@/services/backend'
import type { DelayCorrection, DelayInput, FlightKey, FlightSearch } from '@/model/Flight'
import { toFlight, flightFactsDtoSchema } from './flightDtos'

function flightUrl({ number, date, airport }: FlightKey) {
    return `/api/flights/${encodeURIComponent(number)}/${encodeURIComponent(date)}/${encodeURIComponent(airport)}`
}

export async function getFlights(search: FlightSearch) {
    const params = new URLSearchParams()
    if (search.date) params.set('date', search.date)
    if (search.number) params.set('number', search.number)
    if (search.departureAirport) params.set('departureAirport', search.departureAirport)
    if (search.arrivalAirport) params.set('arrivalAirport', search.arrivalAirport)
    if (search.status) params.set('status', search.status)

    const { data } = await backend.get<unknown>('/api/flights', { params })
    return flightFactsDtoSchema.array().parse(data).map(toFlight)
}

export async function getFlight(key: FlightKey) {
    const { data } = await backend.get<unknown>(flightUrl(key))
    return toFlight(flightFactsDtoSchema.parse(data))
}

export async function registerDelay(key: FlightKey, input: DelayInput) {
    await backend.post<unknown>(`${flightUrl(key)}/delays`, input)
}

export async function correctDelay(key: FlightKey, delayId: string, input: DelayCorrection) {
    await backend.put<unknown>(
        `${flightUrl(key)}/delays/${encodeURIComponent(delayId)}`,
        input,
    )
}

export async function removeDelay(key: FlightKey, delayId: string) {
    await backend.delete<unknown>(
        `${flightUrl(key)}/delays/${encodeURIComponent(delayId)}`,
    )
}

export async function recordDeparture(key: FlightKey, actualTime: string) {
    await backend.post<unknown>(`${flightUrl(key)}/departure`, { actualTime })
}

export async function recordArrival(key: FlightKey, actualTime: string) {
    await backend.post<unknown>(`${flightUrl(key)}/arrival`, { actualTime })
}
