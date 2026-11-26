import type { FlightKey } from '@/model/Load'
import { backend } from '@/services/backend'
import { toLoadPlan, loadPlanDtoSchema } from './loadDtos'

function loadUrl({ number, date, airport }: FlightKey) {
    return `/api/loads/${encodeURIComponent(number)}/${encodeURIComponent(date)}/${encodeURIComponent(airport)}`
}

export async function getLoadPlan(flight: FlightKey) {
    const { data } = await backend.get<unknown>(`${loadUrl(flight)}/plan`)
    return toLoadPlan(loadPlanDtoSchema.parse(data))
}

export async function placeUld(flight: FlightKey, uldCode: string, position: string) {
    await backend.put(`${loadUrl(flight)}/placements/${encodeURIComponent(uldCode)}`, { position })
}

export async function moveUld(flight: FlightKey, uldCode: string, position: string) {
    await backend.patch(`${loadUrl(flight)}/placements/${encodeURIComponent(uldCode)}`, { position })
}

export async function removePlacement(flight: FlightKey, uldCode: string) {
    await backend.delete(`${loadUrl(flight)}/placements/${encodeURIComponent(uldCode)}`)
}

export async function runChecks(flight: FlightKey) {
    await backend.post(`${loadUrl(flight)}/checks`)
}

export async function finaliseLoad(flight: FlightKey, confirmWarnings: boolean) {
    await backend.post(`${loadUrl(flight)}/finalisation`, { confirmWarnings })
}
