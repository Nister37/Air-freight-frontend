import { Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, List, ListItem, ListItemText, Typography } from '@mui/material'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import { toApiError } from '@/utils/apiError'
import { CHECK_NAMES, type LoadCheck } from '@/model/Load'

interface FinaliseDialogProps {
    open: boolean
    flightNumber: string
    warnings: LoadCheck[]
    busy: boolean
    error: unknown
    onConfirm: () => void
    onClose: () => void
}

export default function FinaliseDialog({ open, flightNumber, warnings, busy, error, onConfirm, onClose }: FinaliseDialogProps) {
    return (
        <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Finalise the load of {flightNumber}?</DialogTitle>
            <DialogContent>
                <DialogContentText>
                    After finalising, the load is read-only: ULDs can no longer be placed, moved or taken off the deck.
                </DialogContentText>

                {warnings.length > 0 && (
                    <>
                        <Typography sx={{ mt: 2, fontWeight: 600 }}>
                            {warnings.length === 1 ? 'This warning remains:' : `These ${warnings.length} warnings remain:`}
                        </Typography>
                        <List dense>
                            {warnings.map((warning) => (
                                <ListItem key={warning.kind} disableGutters>
                                    <ListItemText primary={CHECK_NAMES[warning.kind]} secondary={warning.explanation} />
                                </ListItem>
                            ))}
                        </List>
                    </>
                )}

                {error != null && (
                    <Typography sx={{ color: 'error.main', mt: 1 }}>{toApiError(error).message}</Typography>
                )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <SecondaryButton onClick={onClose} disabled={busy}>
                    Cancel
                </SecondaryButton>
                <PrimaryButton onClick={onConfirm} disabled={busy}>
                    {warnings.length > 0 ? 'Finalise with warnings' : 'Finalise'}
                </PrimaryButton>
            </DialogActions>
        </Dialog>
    )
}
