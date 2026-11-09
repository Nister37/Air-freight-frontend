import { Alert, Box, Chip, Divider, LinearProgress, Paper, Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { useState } from 'react'
import { Link } from 'react-router'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import TimeZoneNote from '@/components/ui/TimeZoneNote'
import UnavailableReason from '@/components/ui/UnavailableReason'
import { monoFont } from '@/theme'
import { toApiError } from '@/utils/apiError'
import {
    arrivalBlockedReason,
    delayEditBlockedReason,
    departureBlockedReason,
    loadPath,
    PHASE_LABELS,
    STATUS_LABELS,
    type Delay,
    type DelayCorrection,
    type DelayInput,
    type DelayPhase,
    type Flight,
} from '@/model/Flight'
import ActualTimeDialog from './ActualTimeDialog'
import DelayDialog from './DelayDialog'
import FlightTimes from '@/components/FlightTimes'
import RemoveDelayDialog from './RemoveDelayDialog'

interface FlightDetailsViewProps {
    flight: Flight
    isFlightPlanner: boolean
    refreshing: boolean
    refreshError: unknown
    busy: boolean
    onRetry: () => void
    onRegisterDelay: (input: DelayInput) => Promise<unknown>
    onCorrectDelay: (delayId: string, correction: DelayCorrection) => Promise<unknown>
    onRemoveDelay: (delayId: string) => Promise<unknown>
    onRecordDeparture: (actualTime: string) => Promise<unknown>
    onRecordArrival: (actualTime: string) => Promise<unknown>
}

export default function FlightDetailsView({
    flight,
    isFlightPlanner,
    refreshing,
    refreshError,
    busy,
    onRetry,
    onRegisterDelay,
    onCorrectDelay,
    onRemoveDelay,
    onRecordDeparture,
    onRecordArrival,
}: FlightDetailsViewProps) {
    const [delayDialogOpen, setDelayDialogOpen] = useState(false)
    const [editingDelay, setEditingDelay] = useState<Delay>()
    const [removingDelay, setRemovingDelay] = useState<Delay>()
    const [actualEvent, setActualEvent] = useState<'departure' | 'arrival'>()
    const [actionError, setActionError] = useState<unknown>()
    const departureReason = departureBlockedReason(flight, isFlightPlanner)
    const arrivalReason = arrivalBlockedReason(flight, isFlightPlanner)
    const allowedPhases = (['DEPARTURE', 'ARRIVAL'] as DelayPhase[]).filter(
        (phase) => delayEditBlockedReason(flight, phase, isFlightPlanner) === undefined,
    )

    function openNewDelay() {
        setActionError(undefined)
        setEditingDelay(undefined)
        setDelayDialogOpen(true)
    }

    function openEditDelay(delay: Delay) {
        setActionError(undefined)
        setEditingDelay(delay)
        setDelayDialogOpen(true)
    }

    async function submitDelay(input: DelayInput) {
        setActionError(undefined)
        try {
            if (editingDelay) {
                await onCorrectDelay(editingDelay.id, { minutes: input.minutes, description: input.description })
            } else {
                await onRegisterDelay(input)
            }
            setDelayDialogOpen(false)
        } catch (error: unknown) {
            setActionError(error)
        }
    }

    function openActualEvent(event: 'departure' | 'arrival') {
        setActionError(undefined)
        setActualEvent(event)
    }

    function openRemoveDelay(delay: Delay) {
        setActionError(undefined)
        setRemovingDelay(delay)
    }

    async function removeDelay() {
        if (!removingDelay) return
        setActionError(undefined)
        try {
            await onRemoveDelay(removingDelay.id)
            setRemovingDelay(undefined)
        } catch (error: unknown) {
            setActionError(error)
        }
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
        <Stack spacing={3}>
            <LinearProgress sx={{ visibility: refreshing || busy ? 'visible' : 'hidden' }} />

            {refreshError != null && (
                <Alert severity="warning" action={<SecondaryButton size="small" onClick={onRetry}>Retry</SecondaryButton>}>
                    Couldn't refresh: {toApiError(refreshError).message} Showing the last known state.
                </Alert>
            )}

            <Paper component="header" sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack spacing={2}>
                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ justifyContent: 'space-between' }}>
                        <Box>
                            <Typography variant="overline" color="text.secondary">{flight.key.number}</Typography>
                            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                                <Typography variant="h3" sx={{ fontFamily: monoFont }}>{flight.key.airport}</Typography>
                                <ArrowForwardIcon aria-hidden="true" />
                                <Typography variant="h3" sx={{ fontFamily: monoFont }}>{flight.arrivalAirport}</Typography>
                            </Stack>
                            <Typography color="text.secondary">Aircraft {flight.aircraftRegistration}</Typography>
                        </Box>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            <Chip label={STATUS_LABELS[flight.status]} color="secondary" />
                            <Chip label={flight.finalLoadReceived ? 'Final load received' : 'Final load pending'} variant="outlined" />
                        </Stack>
                    </Stack>
                    <Divider />
                    <FlightTimes flight={flight} />
                    <TimeZoneNote />
                </Stack>
            </Paper>

            <Paper component="section" aria-labelledby="delays-heading" sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack spacing={2}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
                        <Box>
                            <Typography id="delays-heading" variant="h5">Delays</Typography>
                            <Typography variant="body2" color="text.secondary">Estimated times include all registered delays.</Typography>
                        </Box>
                        {isFlightPlanner && (
                            <UnavailableReason reason={allowedPhases.length === 0 ? 'No delay phase can be changed in the current state.' : undefined}>
                                <PrimaryButton startIcon={<AddIcon />} onClick={openNewDelay} disabled={allowedPhases.length === 0 || busy}>
                                    Register delay
                                </PrimaryButton>
                            </UnavailableReason>
                        )}
                    </Stack>

                    {flight.delays.length === 0 ? (
                        <Typography color="text.secondary">No delays registered.</Typography>
                    ) : flight.delays.map((delay) => {
                        const editReason = delayEditBlockedReason(flight, delay.phase, isFlightPlanner)
                        return (
                            <Paper key={delay.id} variant="outlined" sx={{ p: 2 }}>
                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between' }}>
                                    <Box>
                                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                                            <Chip label={delay.code} size="small" />
                                            <Typography variant="body2" color="text.secondary">{PHASE_LABELS[delay.phase]}</Typography>
                                        </Stack>
                                        <Typography>{delay.description}</Typography>
                                        <Typography variant="body2" color="secondary.main">+{delay.minutes} minutes</Typography>
                                    </Box>
                                    {isFlightPlanner && (
                                        <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
                                            <SecondaryButton size="small" onClick={() => openEditDelay(delay)} disabled={!!editReason || busy}>Correct</SecondaryButton>
                                            <SecondaryButton size="small" color="error" onClick={() => openRemoveDelay(delay)} disabled={!!editReason || busy}>Remove</SecondaryButton>
                                        </Stack>
                                    )}
                                </Stack>
                                {editReason && <Typography variant="caption" color="text.secondary">{editReason}</Typography>}
                            </Paper>
                        )
                    })}
                </Stack>
            </Paper>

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

            {isFlightPlanner && delayDialogOpen && (
                <DelayDialog
                    key={editingDelay?.id ?? 'new'}
                    delay={editingDelay}
                    allowedPhases={editingDelay ? [editingDelay.phase] : allowedPhases}
                    busy={busy}
                    error={actionError}
                    onSubmit={submitDelay}
                    onClose={() => setDelayDialogOpen(false)}
                />
            )}
            {isFlightPlanner && (
                <RemoveDelayDialog
                    delay={removingDelay}
                    busy={busy}
                    error={actionError}
                    onConfirm={removeDelay}
                    onClose={() => setRemovingDelay(undefined)}
                />
            )}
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
        </Stack>
    )
}
