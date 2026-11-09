import { Alert, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import { toApiError } from '@/utils/apiError'
import type { Delay } from '@/model/Flight'

interface RemoveDelayDialogProps {
    delay?: Delay
    busy: boolean
    error: unknown
    onConfirm: () => void
    onClose: () => void
}

export default function RemoveDelayDialog({ delay, busy, error, onConfirm, onClose }: RemoveDelayDialogProps) {
    return (
        <Dialog open={delay !== undefined} onClose={busy ? undefined : onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Remove delay {delay?.code}?</DialogTitle>
            <DialogContent>
                <DialogContentText>
                    The estimated flight times will be recalculated without these {delay?.minutes} minutes.
                </DialogContentText>
                {error != null && <Alert severity="error" sx={{ mt: 2 }}>{toApiError(error).message}</Alert>}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <SecondaryButton onClick={onClose} disabled={busy}>Cancel</SecondaryButton>
                <PrimaryButton color="error" onClick={onConfirm} disabled={busy}>Remove delay</PrimaryButton>
            </DialogActions>
        </Dialog>
    )
}
