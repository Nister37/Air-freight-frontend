import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack, TextField } from '@mui/material'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import { toApiError } from '@/utils/apiError'
import { currentLocalInput, isValidLocalInput, TIME_ZONE_LABEL, toBackend } from '@/utils/time'

const schema = z.object({
    actualTime: z.string().min(1, 'Enter the actual time.')
        .refine(isValidLocalInput, 'Enter a valid Brussels date and time.')
        .refine((value) => !isValidLocalInput(value) || toBackend(value) <= new Date().toISOString().slice(0, 19),
            'Actual time cannot be in the future.'),
})
type ActualTimeValues = z.infer<typeof schema>

interface ActualTimeDialogProps {
    open: boolean
    event: 'departure' | 'arrival'
    busy: boolean
    error: unknown
    onSubmit: (actualTime: string) => void
    onClose: () => void
}

export default function ActualTimeDialog({ open, event, busy, error, onSubmit, onClose }: ActualTimeDialogProps) {
    const { register, handleSubmit, reset, formState: { errors } } = useForm<ActualTimeValues>({
        resolver: zodResolver(schema),
        defaultValues: { actualTime: currentLocalInput() },
    })

    useEffect(() => {
        if (open) reset({ actualTime: currentLocalInput() })
    }, [open, reset])

    return (
        <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Record actual {event}</DialogTitle>
            <DialogContent>
                <Stack component="form" noValidate id="actual-time-form" spacing={2} sx={{ pt: 1 }} onSubmit={handleSubmit((values) => onSubmit(toBackend(values.actualTime)))}>
                    <DialogContentText>
                        Enter the observed {event} time in {TIME_ZONE_LABEL}. Future or implausible times are rejected by the operation rules.
                    </DialogContentText>
                    <TextField
                        label={`Actual ${event}`}
                        type="datetime-local"
                        slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: currentLocalInput() } }}
                        error={!!errors.actualTime}
                        helperText={errors.actualTime?.message}
                        {...register('actualTime')}
                    />
                    {error != null && <Alert severity="error">{toApiError(error).message}</Alert>}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <SecondaryButton onClick={onClose} disabled={busy}>Cancel</SecondaryButton>
                <PrimaryButton type="submit" form="actual-time-form" disabled={busy}>Record {event}</PrimaryButton>
            </DialogActions>
        </Dialog>
    )
}
