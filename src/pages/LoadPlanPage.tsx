import { LinearProgress, Stack, Typography } from '@mui/material'
import { useContext } from 'react'
import { useParams } from 'react-router'
import ApiErrorPage from '@/components/ApiErrorPage'
import EmptyState from '@/components/ui/EmptyState'
import LoadingState from '@/components/ui/LoadingState'
import PageBackButton from '@/components/ui/PageBackButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import { SecurityContext } from '@/context/SecurityContext'
import { useLoadActions, useLoadPlan } from '@/hooks/useLoadPlan'
import { flightPath } from '@/model/Flight'
import type { FlightKey } from '@/model/Load'
import { ROLES } from '@/model/User'
import { toApiError } from '@/utils/apiError'
import LoadPlanView from '@/components/LoadPlanView/LoadPlanView'
import LoadSelectionProvider from '@/components/LoadPlanView/LoadSelectionProvider'
import { flightKeySchema } from '@/model/flightSchemas'
import NotFoundPage from './NotFoundPage'

export default function LoadPlanPage() {
    const { number, date, airport } = useParams()
    const parsed = flightKeySchema.safeParse({ number, date, airport })
    if (!parsed.success) return <NotFoundPage />
    const flight = parsed.data
    return (
        <Stack spacing={3}>
            <PageBackButton to={flightPath(flight)}>Back to flight</PageBackButton>
            <LoadSelectionProvider key={flightPath(flight)}>
                <LoadPlanScreen flight={flight} />
            </LoadSelectionProvider>
        </Stack>
    )
}

function LoadPlanScreen({ flight }: { flight: FlightKey }) {
    const { isFetching, isError, error, plan, refetch } = useLoadPlan(flight)
    const actions = useLoadActions(flight)
    const { hasRole } = useContext(SecurityContext)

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
            <LinearProgress sx={{ visibility: isFetching || actions.isBusy ? 'visible' : 'hidden' }} />
            {isError && (
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'error.main' }}>
                    <Typography variant="body2" sx={{ color: 'inherit' }}>
                        Couldn't refresh the load plan: {toApiError(error).message} Showing the last known state.
                    </Typography>
                    <SecondaryButton size="small" onClick={() => refetch()}>Retry</SecondaryButton>
                </Stack>
            )}
            <LoadPlanView
                plan={plan}
                isLoadPlanner={hasRole(ROLES.loadPlanner)}
                busy={actions.isBusy}
                onPlace={(uldCode, position) => actions.place.mutateAsync({ uldCode, position })}
                onMove={(uldCode, position) => actions.move.mutateAsync({ uldCode, position })}
                onRemove={(uldCode) => actions.remove.mutateAsync(uldCode)}
                onRunChecks={() => actions.check.mutateAsync()}
                onFinalise={(confirmWarnings) => actions.finalise.mutateAsync(confirmWarnings)}
            />
        </Stack>
    )
}
