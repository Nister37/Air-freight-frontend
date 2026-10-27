import { LinearProgress, Stack, Typography } from '@mui/material'
import { useParams } from 'react-router'
import ApiErrorPage from '../components/ApiErrorPage'
import EmptyState from '../components/EmptyState'
import LoadingState from '../components/LoadingState'
import SecondaryButton from '../components/SecondaryButton'
import TimeZoneNote from '../components/TimeZoneNote'
import { useLoadPlan } from '../hooks/useLoadPlan'
import type { FlightKey } from '../model/Load'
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
        <Stack spacing={2}>
            <LinearProgress sx={{ visibility: isFetching ? 'visible' : 'hidden' }} />
            <Typography variant="h4">
                Load · {plan.flight.number} → {plan.destination}
            </Typography>
            <TimeZoneNote />
            {/* temporary: proves the data arrives, replaced in L5 */}
            <pre>{JSON.stringify(plan, null, 2)}</pre>
        </Stack>
    )
}