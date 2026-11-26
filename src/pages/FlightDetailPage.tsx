import { Stack } from '@mui/material'
import { useContext } from 'react'
import { useParams } from 'react-router'
import ApiErrorPage from '@/components/ApiErrorPage'
import LoadingState from '@/components/ui/LoadingState'
import PageBackButton from '@/components/ui/PageBackButton'
import FlightDetailsView from '@/components/FlightDetailsView/FlightDetailsView'
import { SecurityContext } from '@/context/SecurityContext'
import { useFlight, useFlightActions } from '@/hooks/useFlights'
import { flightPath, type FlightKey } from '@/model/Flight'
import { flightKeySchema } from '@/model/flightSchemas'
import { ROLES } from '@/model/User'
import NotFoundPage from './NotFoundPage'

export default function FlightDetailPage() {
    const { number, date, airport } = useParams()
    const parsed = flightKeySchema.safeParse({ number, date, airport })
    if (!parsed.success) return <NotFoundPage />
    const flightKey = parsed.data
    return (
        <Stack spacing={3}>
            <PageBackButton to="/flights">Back to flights</PageBackButton>
            <FlightDetailContent key={flightPath(flightKey)} flightKey={flightKey} />
        </Stack>
    )
}

interface FlightDetailContentProps {
    flightKey: FlightKey
}

function FlightDetailContent({ flightKey }: FlightDetailContentProps) {
    const query = useFlight(flightKey)
    const actions = useFlightActions(flightKey)
    const { hasRole } = useContext(SecurityContext)

    if (!query.data && query.isError) return <ApiErrorPage error={query.error} onRetry={() => query.refetch()} />
    if (!query.data) return <LoadingState message="Loading flight…" />

    return (
        <FlightDetailsView
            flight={query.data}
            isFlightPlanner={hasRole(ROLES.flightPlanner)}
            refreshing={query.isFetching}
            refreshError={query.isError ? query.error : undefined}
            busy={actions.isBusy}
            pendingDelay={actions.addDelay.isPending ? actions.addDelay.variables : undefined}
            onRetry={() => query.refetch()}
            onRegisterDelay={actions.addDelay.mutateAsync}
            onCorrectDelay={(delayId, correction) => actions.editDelay.mutateAsync({ delayId, ...correction })}
            onRemoveDelay={actions.deleteDelay.mutateAsync}
            onRecordDeparture={actions.depart.mutateAsync}
            onRecordArrival={actions.arrive.mutateAsync}
        />
    )
}
