import { backend } from '@/services/backend'
import type { DelayCorrection, DelayInput, FlightKey, FlightSearch } from '@/model/Flight'
import { toFlight, type FlightFactsDto } from './flightDtos'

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

    const { data } = await backend.get<FlightFactsDto[]>('/api/flights', { params })
    return data.map(toFlight)
}

export async function getFlight(key: FlightKey) {
    const { data } = await backend.get<FlightFactsDto>(flightUrl(key))
    return toFlight(data)
}

export async function registerDelay(key: FlightKey, input: DelayInput) {
    const { data } = await backend.post<FlightFactsDto>(`${flightUrl(key)}/delays`, input)
    return toFlight(data)
}

export async function correctDelay(key: FlightKey, delayId: string, input: DelayCorrection) {
    const { data } = await backend.put<FlightFactsDto>(
        `${flightUrl(key)}/delays/${encodeURIComponent(delayId)}`,
        input,
    )
    return toFlight(data)
}

export async function removeDelay(key: FlightKey, delayId: string) {
    const { data } = await backend.delete<FlightFactsDto>(
        `${flightUrl(key)}/delays/${encodeURIComponent(delayId)}`,
    )
    return toFlight(data)
}

export async function recordDeparture(key: FlightKey, actualTime: string) {
    const { data } = await backend.post<FlightFactsDto>(`${flightUrl(key)}/departure`, { actualTime })
    return toFlight(data)
}

export async function recordArrival(key: FlightKey, actualTime: string) {
    const { data } = await backend.post<FlightFactsDto>(`${flightUrl(key)}/arrival`, { actualTime })
    return toFlight(data)
}
