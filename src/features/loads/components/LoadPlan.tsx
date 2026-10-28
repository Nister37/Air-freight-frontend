import { Box, LinearProgress, Stack, Typography } from '@mui/material'
import { useContext, useState } from 'react'
import ApiErrorPage from '@/components/ApiErrorPage'
import EmptyState from '@/components/ui/EmptyState'
import LoadingState from '@/components/ui/LoadingState'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import TimeZoneNote from '@/components/ui/TimeZoneNote'
import UnavailableReason from '@/components/ui/UnavailableReason'
import { SecurityContext } from '@/providers/SecurityContext'
import { ROLES } from '@/types/User'
import { toApiError } from '@/utils/apiError'
import { useLoadActions, useLoadPlan } from '../hooks/useLoadPlan'
import {
    editBlockedReason,
    finaliseBlockedReason,
    problemCodes,
    softWarnings,
    type FlightKey,
    type Uld,
} from '../types/Load'
import CargoPanel from './CargoPanel'
import ChecksPanel from './ChecksPanel'
import DeckView from './DeckView'
import FinaliseDialog from './FinaliseDialog'
import LoadHeaderView from './LoadHeaderView'
import LoadingWindowBanner from './LoadingWindowBanner'
import SelectionBar from './SelectionBar'

interface LoadPlanProps {
    flight: FlightKey
}

export default function LoadPlan({ flight }: LoadPlanProps) {
    // ALL hooks first: never after an early return (rules of hooks)
    const { isFetching, isError, error, plan, refetch } = useLoadPlan(flight)
    const actions = useLoadActions(flight)
    const { hasRole } = useContext(SecurityContext)
    const [selectedCode, setSelectedCode] = useState<string>()
    const [confirmOpen, setConfirmOpen] = useState(false)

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

    // derived from data + role on every render
    const editReason = editBlockedReason(plan, hasRole(ROLES.loadPlanner))
    const canEdit = editReason === undefined
    const warnings = softWarnings(plan)
    const finaliseReason = finaliseBlockedReason(plan)
    const selected = plan.ulds.find((uld) => uld.code === selectedCode)
    const actionError = [actions.place, actions.move, actions.remove, actions.check].find((m) => m.isError)?.error
    const clearSelection = { onSuccess: () => setSelectedCode(undefined) }

    function handleSelect(code: string) {
        if (actions.isBusy) return
        setSelectedCode((current) => (current === code ? undefined : code))
    }

    function handleCellClick(position: string, uld: Uld | undefined) {
        if (actions.isBusy) return
        if (uld) {
            handleSelect(uld.code) // clicking a ULD on the deck selects it
            return
        }
        if (!selected) return // free position, nothing selected
        const input = { uldCode: selected.code, position }
        actions.clearErrors()
        if (selected.position === null) actions.place.mutate(input, clearSelection)
        else actions.move.mutate(input, clearSelection)
    }

    function handleRemove() {
        if (selected) { actions.clearErrors(); actions.remove.mutate(selected.code, clearSelection) }
    }

    function handleFinalise() {
        actions.finalise.mutate(warnings.length > 0, {
            onSuccess: () => {
                setConfirmOpen(false)
                setSelectedCode(undefined)
            },
        })
    }

    function closeFinaliseDialog() {
        setConfirmOpen(false)
        actions.finalise.reset() // forget an old error, so the dialog opens clean next time
    }

    return (
        <Stack spacing={3}>
            <LinearProgress sx={{ visibility: isFetching || actions.isBusy ? 'visible' : 'hidden' }} />
            {plan && isError && (
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'error.main' }}>
                    <Typography variant="body2" sx={{ color: 'inherit' }}>
                        Couldn't refresh the load plan: {toApiError(error).message} Showing the last known state.
                    </Typography>
                    <SecondaryButton size="small" onClick={() => refetch()}>Retry</SecondaryButton>
                </Stack>
            )}
            <LoadHeaderView
                flightNumber={plan.flight.number}
                from={plan.flight.airport}
                to={plan.destination}
                aircraft={plan.aircraft}
                finalised={plan.finalised}
                actions={
                    canEdit && (
                        <>
                            <SecondaryButton onClick={() => { actions.clearErrors(); actions.check.mutate() }} disabled={actions.isBusy}>
                                Run checks
                            </SecondaryButton>
                            <UnavailableReason reason={finaliseReason}>
                                <PrimaryButton onClick={() => setConfirmOpen(true)} disabled={!!finaliseReason || actions.isBusy}>
                                    Finalise load
                                </PrimaryButton>
                            </UnavailableReason>
                        </>
                    )
                }
            />
            <TimeZoneNote />
            <LoadingWindowBanner
                windowOpen={plan.windowOpen}
                finalised={plan.finalised}
                opensAt={plan.windowOpensAt}
                closesAt={plan.windowClosesAt}
            />
            <SelectionBar
                selected={selected}
                editReason={editReason}
                busy={actions.isBusy}
                error={actionError}
                onRemove={handleRemove}
                onCancel={() => setSelectedCode(undefined)}
            />

            <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} sx={{ alignItems: 'stretch' }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <DeckView
                        floorPlan={plan.floorPlan}
                        placedUlds={plan.placedUlds}
                        flightDestination={plan.destination}
                        blockages={plan.blockages}
                        aircraft={plan.aircraft}
                        selectedCode={selectedCode}
                        onCellClick={canEdit ? handleCellClick : undefined}
                    />
                </Box>
                <Box sx={{ width: { lg: 340 }, flexShrink: 0 }}>
                    <CargoPanel
                        unplacedUlds={plan.unplacedUlds}
                        placedUlds={plan.placedUlds}
                        flightDestination={plan.destination}
                        problems={problemCodes(plan.blockages)}
                        selectedCode={selectedCode}
                        onSelect={canEdit ? handleSelect : undefined}
                    />
                </Box>
            </Stack>

            <ChecksPanel checks={plan.checks} />

            <FinaliseDialog
                open={confirmOpen}
                flightNumber={plan.flight.number}
                warnings={warnings}
                busy={actions.finalise.isPending}
                error={actions.finalise.error}
                onConfirm={handleFinalise}
                onClose={closeFinaliseDialog}
            />
        </Stack>
    )
}