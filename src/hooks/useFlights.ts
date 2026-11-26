import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { DelayCorrection, DelayInput, FlightKey, FlightSearch } from '@/model/Flight'
import {
    correctDelay,
    getFlight,
    getFlights,
    recordArrival,
    recordDeparture,
    registerDelay,
    removeDelay,
} from '@/services/flightService'

export const flightKeys = {
    all: ['flights'] as const,
    list: (search: FlightSearch) => ['flights', 'list', search] as const,
    detail: ({ number, date, airport }: FlightKey) => ['flights', 'detail', number, date, airport] as const,
}

export function useFlights(search: FlightSearch, enabled = true) {
    return useQuery({
        queryKey: flightKeys.list(search),
        enabled,
        queryFn: () => getFlights(search),
        refetchInterval: 30_000,
    })
}

export function useFlight(key: FlightKey) {
    return useQuery({
        queryKey: flightKeys.detail(key),
        queryFn: () => getFlight(key),
        refetchInterval: (query) => (query.state.data?.status === 'LANDED' ? false : 30_000),
    })
}

interface CorrectDelayVariables extends DelayCorrection {
    delayId: string
}

export function useFlightActions(key: FlightKey) {
    const queryClient = useQueryClient()

    function refresh() {
        return queryClient.invalidateQueries({ queryKey: flightKeys.all })
    }

    const addDelay = useMutation({
        mutationFn: (input: DelayInput) => registerDelay(key, input),
        onSettled: refresh,
    })
    const editDelay = useMutation({
        mutationFn: ({ delayId, minutes, description }: CorrectDelayVariables) =>
            correctDelay(key, delayId, { minutes, description }),
        onSuccess: refresh,
    })
    const deleteDelay = useMutation({
        mutationFn: (delayId: string) => removeDelay(key, delayId),
        onSuccess: refresh,
    })
    const depart = useMutation({
        mutationFn: (actualTime: string) => recordDeparture(key, actualTime),
        onSuccess: refresh,
    })
    const arrive = useMutation({
        mutationFn: (actualTime: string) => recordArrival(key, actualTime),
        onSuccess: refresh,
    })

    const isBusy = addDelay.isPending || editDelay.isPending || deleteDelay.isPending || depart.isPending || arrive.isPending
    return { addDelay, editDelay, deleteDelay, depart, arrive, isBusy }
}
