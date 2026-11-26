import { Alert, Box, Chip, Paper, Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { useState } from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import UnavailableReason from '@/components/ui/UnavailableReason'
import { delayEditBlockedReason, PHASE_LABELS, type Delay, type DelayCorrection, type DelayInput, type DelayPhase, type Flight } from '@/model/Flight'
import DelayDialog from './DelayDialog'
import RemoveDelayDialog from './RemoveDelayDialog'

interface FlightDelaysProps {
    flight: Flight
    isFlightPlanner: boolean
    busy: boolean
    pendingDelay?: DelayInput
    onRegisterDelay: (input: DelayInput) => Promise<unknown>
    onCorrectDelay: (delayId: string, correction: DelayCorrection) => Promise<unknown>
    onRemoveDelay: (delayId: string) => Promise<unknown>
}

export default function FlightDelays({ flight, isFlightPlanner, busy, pendingDelay, onRegisterDelay, onCorrectDelay, onRemoveDelay }: FlightDelaysProps) {
    const [delayDialogOpen, setDelayDialogOpen] = useState(false)
    const [editingDelay, setEditingDelay] = useState<Delay>()
    const [removingDelay, setRemovingDelay] = useState<Delay>()
    const [actionError, setActionError] = useState<unknown>()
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

    return (
        <>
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

                    {pendingDelay && (
                        <Alert severity="info" role="status">
                            Saving delay {pendingDelay.code}: +{pendingDelay.minutes} minutes — {pendingDelay.description}
                        </Alert>
                    )}
                    {flight.delays.length === 0 && !pendingDelay ? (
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
        </>
    )
}
