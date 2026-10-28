import { Box, LinearProgress, Stack } from '@mui/material'
import ApiErrorPage from '@/components/ApiErrorPage'
import EmptyState from '@/components/ui/EmptyState'
import LoadingState from '@/components/ui/LoadingState'
import SecondaryButton from '@/components/ui/SecondaryButton'
import TimeZoneNote from '@/components/ui/TimeZoneNote'
import { useLoadPlan } from '../hooks/useLoadPlan'
import { problemCodes, type FlightKey } from '../types/Load'
import { toApiError } from '@/utils/apiError'
import CargoPanel from './CargoPanel'
import ChecksPanel from './ChecksPanel'
import DeckView from './DeckView'
import LoadHeaderView from './LoadHeaderView'
import LoadingWindowBanner from './LoadingWindowBanner'

interface LoadPlanProps {
    flight: FlightKey
}

export default function LoadPlan({ flight }: LoadPlanProps) {
    const { isFetching, isError, error, plan, refetch } = useLoadPlan(flight)

    if (!plan && isError) {
        if (toApiError(error).status === 404) {
            return (
                <Stack spacing={2} sx={{ alignItems: 'center' }}>
                    <EmptyState
                        title="No load for this flight yet"
                        reason="A load is created automatically once the flight arrives from the schedule feed. Try again in a moment."
                    />
                    <SecondaryButton onClick={() => refetch()}>Check again</SecondaryButton>
                </Stack>
            )
        }
        return <ApiErrorPage error={error} onRetry={() => refetch()} />
    }

    if (!plan) return <LoadingState message="Loading load plan…" />

    return (
        <Stack spacing={3}>
            <LinearProgress sx={{ visibility: isFetching ? 'visible' : 'hidden' }} />
            <LoadHeaderView
                flightNumber={plan.flight.number}
                from={plan.flight.airport}
                to={plan.destination}
                aircraft={plan.aircraft}
                finalised={plan.finalised}
            />
            <TimeZoneNote />
            <LoadingWindowBanner
                windowOpen={plan.windowOpen}
                finalised={plan.finalised}
                opensAt={plan.windowOpensAt}
                closesAt={plan.windowClosesAt}
            />

            <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} sx={{ alignItems: 'stretch' }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <DeckView
                        floorPlan={plan.floorPlan}
                        placedUlds={plan.placedUlds}
                        flightDestination={plan.destination}
                        blockages={plan.blockages}
                        aircraft={plan.aircraft}
                    />
                </Box>
                <Box sx={{ width: { lg: 340 }, flexShrink: 0 }}>
                    <CargoPanel
                        unplacedUlds={plan.unplacedUlds}
                        placedUlds={plan.placedUlds}
                        flightDestination={plan.destination}
                        problems={problemCodes(plan.blockages)}
                    />
                </Box>
            </Stack>

            <ChecksPanel checks={plan.checks} />
        </Stack>
    )
}
