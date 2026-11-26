import { Paper, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { Link } from 'react-router'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import UnavailableReason from '@/components/ui/UnavailableReason'
import { arrivalBlockedReason, departureBlockedReason, loadPath, type Flight } from '@/model/Flight'
import ActualTimeDialog from './ActualTimeDialog'

interface FlightOperationsProps {
    flight: Flight
    isFlightPlanner: boolean
    busy: boolean
    onRecordDeparture: (actualTime: string) => Promise<unknown>
    onRecordArrival: (actualTime: string) => Promise<unknown>
}

export default function FlightOperations({ flight, isFlightPlanner, busy, onRecordDeparture, onRecordArrival }: FlightOperationsProps) {
    const [actualEvent, setActualEvent] = useState<'departure' | 'arrival'>()
    const [actionError, setActionError] = useState<unknown>()
    const departureReason = departureBlockedReason(flight, isFlightPlanner)
    const arrivalReason = arrivalBlockedReason(flight, isFlightPlanner)

    function openActualEvent(event: 'departure' | 'arrival') {
        setActionError(undefined)
        setActualEvent(event)
    }

    async function recordActualTime(actualTime: string) {
        setActionError(undefined)
        try {
            if (actualEvent === 'departure') await onRecordDeparture(actualTime)
            else await onRecordArrival(actualTime)
            setActualEvent(undefined)
        } catch (error: unknown) {
            setActionError(error)
        }
    }

    return (
        <>
            <Paper component="section" aria-labelledby="operations-heading" sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack spacing={2}>
                    <Typography id="operations-heading" variant="h5">Operations</Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'flex-start' }}>
                        {isFlightPlanner && (
                            <>
                                <UnavailableReason reason={departureReason}>
                                    <PrimaryButton onClick={() => openActualEvent('departure')} disabled={!!departureReason || busy}>
                                        Record departure
                                    </PrimaryButton>
                                </UnavailableReason>
                                <UnavailableReason reason={arrivalReason}>
                                    <PrimaryButton onClick={() => openActualEvent('arrival')} disabled={!!arrivalReason || busy}>
                                        Record arrival
                                    </PrimaryButton>
                                </UnavailableReason>
                            </>
                        )}
                        <SecondaryButton component={Link} to={loadPath(flight.key)}>Open load plan</SecondaryButton>
                    </Stack>
                </Stack>
            </Paper>

            {isFlightPlanner && actualEvent && (
                <ActualTimeDialog
                    open
                    event={actualEvent}
                    busy={busy}
                    error={actionError}
                    onSubmit={recordActualTime}
                    onClose={() => setActualEvent(undefined)}
                />
            )}
        </>
    )
}
