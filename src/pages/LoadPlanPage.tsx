import { Box, LinearProgress, Stack } from '@mui/material'
import { useParams } from 'react-router'
import ApiErrorPage from '../components/ApiErrorPage'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import SecondaryButton from '../components/SecondaryButton'
import TimeZoneNote from '../components/TimeZoneNote'
import CargoPanel from '../components/load/CargoPanel'
import ChecksPanel from '../components/load/ChecksPanel'
import DeckView from '../components/load/DeckView'
import LoadHeaderView from '../components/load/LoadHeaderView'
import LoadingWindowBanner from '../components/load/LoadingWindowBanner'
import { useLoadPlan } from '../hooks/useLoadPlan'
import { problemCodes, type FlightKey } from '../model/Load'
import { toApiError } from '../utils/apiError'
import NotFoundPage from './NotFoundPage'

export default function LoadPlanPage() {
    const { number, date, airport } = useParams()
    if (!number || !date || !airport) return <NotFoundPage />
    return <LoadPlan flight={{ number, date, airport }} />
}

function LoadPlan({ flight }: { flight: FlightKey }) {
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