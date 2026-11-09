import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { FlightKey } from '@/model/Load'
import { toApiError } from '@/utils/apiError'
import {
    finaliseLoad,
    getLoadPlan,
    moveUld,
    placeUld,
    removePlacement,
    runChecks,
} from '@/services/loadService'


export function loadKey({ number, date, airport }: FlightKey) {
    return ['loads', number, date, airport] as const
}

export function useLoadPlan(flight: FlightKey) {
    const { isPending, isFetching, isError, error, data: plan, refetch } = useQuery({
        queryKey: loadKey(flight),
        queryFn: () => getLoadPlan(flight),
        refetchInterval: (query) => (query.state.data?.finalised ? false : 60_000), // the loading window opens/closes over time
        retry: (failureCount, error) => {
            const status = toApiError(error).status
            if (status !== undefined && status < 500) return false
            return failureCount < 3
        },
    })
    return { isPending, isFetching, isError, error, plan, refetch }
}

interface PlacementInput {
    uldCode: string
    position: string
}

export function useLoadActions(flight: FlightKey) {
    const queryClient = useQueryClient()
    const refresh = () => queryClient.invalidateQueries({ queryKey: loadKey(flight) })

    const place = useMutation({
        mutationFn: ({ uldCode, position }: PlacementInput) => placeUld(flight, uldCode, position),
        onSettled: refresh,
    })
    const move = useMutation({
        mutationFn: ({ uldCode, position }: PlacementInput) => moveUld(flight, uldCode, position),
        onSettled: refresh,
    })
    const remove = useMutation({
        mutationFn: (uldCode: string) => removePlacement(flight, uldCode),
        onSettled: refresh,
    })
    const check = useMutation({
        mutationFn: () => runChecks(flight),
        onSettled: refresh,
    })
    const finalise = useMutation({
        mutationFn: (confirmWarnings: boolean) => finaliseLoad(flight, confirmWarnings),
        onSettled: refresh,
    })

    const isBusy = place.isPending || move.isPending || remove.isPending || check.isPending || finalise.isPending
    const clearErrors = () => { place.reset(); move.reset(); remove.reset(); check.reset() }

    return { place, move, remove, check, finalise, isBusy, clearErrors }
}
