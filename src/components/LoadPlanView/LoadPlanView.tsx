import { Box, Stack } from '@mui/material'
import { useState } from 'react'
import { useLoadSelection } from '@/stores/loadSelectionStore'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import TimeZoneNote from '@/components/ui/TimeZoneNote'
import UnavailableReason from '@/components/ui/UnavailableReason'
import {
    editBlockedReason,
    finaliseBlockedReason,
    problemCodes,
    softWarnings,
    type LoadPlan,
    type Uld,
} from '@/model/Load'
import CargoPanel from './CargoPanel'
import ChecksPanel from './ChecksPanel'
import DeckView from './DeckView'
import FinaliseDialog from './FinaliseDialog'
import LoadHeaderView from './LoadHeaderView'
import LoadingWindowBanner from './LoadingWindowBanner'
import SelectionBar from './SelectionBar'

interface LoadPlanViewProps {
    plan: LoadPlan
    isLoadPlanner: boolean
    busy: boolean
    onPlace: (uldCode: string, position: string) => Promise<unknown>
    onMove: (uldCode: string, position: string) => Promise<unknown>
    onRemove: (uldCode: string) => Promise<unknown>
    onRunChecks: () => Promise<unknown>
    onFinalise: (confirmWarnings: boolean) => Promise<unknown>
}

export default function LoadPlanView({ plan, isLoadPlanner, busy, onPlace, onMove, onRemove, onRunChecks, onFinalise }: LoadPlanViewProps) {
    const selectedCode = useLoadSelection((state) => state.selectedCode)
    const toggleSelection = useLoadSelection((state) => state.toggleSelection)
    const clearSelection = useLoadSelection((state) => state.clearSelection)
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [actionError, setActionError] = useState<unknown>()
    const [finaliseError, setFinaliseError] = useState<unknown>()

    // derived from data + role on every render
    const editReason = editBlockedReason(plan, isLoadPlanner)
    const canEdit = editReason === undefined
    const warnings = softWarnings(plan)
    const finaliseReason = finaliseBlockedReason(plan)
    const selected = plan.ulds.find((uld) => uld.code === selectedCode)

    async function changePlacement(action: () => Promise<unknown>) {
        setActionError(undefined)
        try {
            await action()
            clearSelection()
        } catch (error) {
            setActionError(error)
        }
    }

    function handleSelect(code: string) {
        if (busy) return
        toggleSelection(code)
    }

    function handleCellClick(position: string, uld: Uld | undefined) {
        if (busy) return
        if (uld) {
            handleSelect(uld.code) // clicking a ULD on the deck selects it
            return
        }
        if (!canEdit || !selected) return // read-only or no cargo selected
        if (selected.position === null) void changePlacement(() => onPlace(selected.code, position))
        else void changePlacement(() => onMove(selected.code, position))
    }

    function handleRemove() {
        if (selected && !busy) void changePlacement(() => onRemove(selected.code))
    }

    async function handleChecks() {
        setActionError(undefined)
        try {
            await onRunChecks()
        } catch (error) {
            setActionError(error)
        }
    }

    async function handleFinalise() {
        setFinaliseError(undefined)
        try {
            await onFinalise(warnings.length > 0)
            setConfirmOpen(false)
            clearSelection()
        } catch (error) {
            setFinaliseError(error)
        }
    }

    function closeFinaliseDialog() {
        setConfirmOpen(false)
        setFinaliseError(undefined)
    }

    return (
        <Stack spacing={3}>
            <LoadHeaderView
                flightNumber={plan.flight.number}
                from={plan.flight.airport}
                to={plan.destination}
                aircraft={plan.aircraft}
                finalised={plan.finalised}
                actions={
                    canEdit && (
                        <>
                            <SecondaryButton onClick={() => void handleChecks()} disabled={busy}>
                                Run checks
                            </SecondaryButton>
                            <UnavailableReason reason={finaliseReason}>
                                <PrimaryButton onClick={() => setConfirmOpen(true)} disabled={!!finaliseReason || busy}>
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
                busy={busy}
                error={actionError}
                onRemove={handleRemove}
                onCancel={() => clearSelection()}
            />

            <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} sx={{ alignItems: 'stretch' }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <DeckView
                        floorPlan={plan.floorPlan}
                        placedUlds={plan.placedUlds}
                        flightDestination={plan.destination}
                        blockages={plan.blockages}
                        aircraft={plan.aircraft}
                        onCellClick={handleCellClick}
                    />
                </Box>
                <Box sx={{ width: { lg: 340 }, flexShrink: 0 }}>
                    <CargoPanel
                        unplacedUlds={plan.unplacedUlds}
                        placedUlds={plan.placedUlds}
                        flightDestination={plan.destination}
                        problems={problemCodes(plan.blockages)}
                        onSelect={handleSelect}
                    />
                </Box>
            </Stack>

            <ChecksPanel checks={plan.checks} />

            <FinaliseDialog
                open={confirmOpen}
                flightNumber={plan.flight.number}
                warnings={warnings}
                busy={busy}
                error={finaliseError}
                onConfirm={() => void handleFinalise()}
                onClose={closeFinaliseDialog}
            />
        </Stack>
    )
}
