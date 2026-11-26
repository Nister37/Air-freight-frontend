import { Alert, LinearProgress, Stack } from '@mui/material'
import SecondaryButton from '@/components/ui/SecondaryButton'
import { toApiError } from '@/utils/apiError'
import type { DelayCorrection, DelayInput, Flight } from '@/model/Flight'
import FlightOverview from './FlightOverview'
import FlightDelays from './FlightDelays'
import FlightOperations from './FlightOperations'

interface FlightDetailsViewProps {
    flight: Flight
    isFlightPlanner: boolean
    refreshing: boolean
    refreshError: unknown
    busy: boolean
    pendingDelay?: DelayInput
    onRetry: () => void
    onRegisterDelay: (input: DelayInput) => Promise<unknown>
    onCorrectDelay: (delayId: string, correction: DelayCorrection) => Promise<unknown>
    onRemoveDelay: (delayId: string) => Promise<unknown>
    onRecordDeparture: (actualTime: string) => Promise<unknown>
    onRecordArrival: (actualTime: string) => Promise<unknown>
}

export default function FlightDetailsView({
    flight, isFlightPlanner, refreshing, refreshError, busy, pendingDelay, onRetry,
    onRegisterDelay, onCorrectDelay, onRemoveDelay, onRecordDeparture, onRecordArrival,
}: FlightDetailsViewProps) {
    return (
        <Stack spacing={3}>
            <LinearProgress sx={{ visibility: refreshing || busy ? 'visible' : 'hidden' }} />
            {refreshError != null && (
                <Alert severity="warning" action={<SecondaryButton size="small" onClick={onRetry}>Retry</SecondaryButton>}>
                    Couldn't refresh: {toApiError(refreshError).message} Showing the last known state.
                </Alert>
            )}
            <FlightOverview flight={flight} />
            <FlightDelays
                flight={flight}
                isFlightPlanner={isFlightPlanner}
                busy={busy}
                pendingDelay={pendingDelay}
                onRegisterDelay={onRegisterDelay}
                onCorrectDelay={onCorrectDelay}
                onRemoveDelay={onRemoveDelay}
            />
            <FlightOperations
                flight={flight}
                isFlightPlanner={isFlightPlanner}
                busy={busy}
                onRecordDeparture={onRecordDeparture}
                onRecordArrival={onRecordArrival}
            />
        </Stack>
    )
}
