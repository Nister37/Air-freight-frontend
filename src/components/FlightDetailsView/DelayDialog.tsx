import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import { toApiError } from '@/utils/apiError'
import { IATA_DELAY_CODES, isIataDelayCode } from './iataDelayCodes'
import { PHASE_LABELS, type Delay, type DelayInput, type DelayPhase } from '@/model/Flight'

const schema = z.object({
    phase: z.enum(['DEPARTURE', 'ARRIVAL']),
    code: z.string().refine(isIataDelayCode, 'Choose an IATA delay code.'),
    minutes: z.number().int().min(1, 'Enter at least 1 minute.').max(720, 'Enter no more than 720 minutes.'),
    description: z.string().trim().min(1, 'Enter a description.'),
})

type DelayValues = z.infer<typeof schema>

interface DelayDialogProps {
    delay?: Delay
    allowedPhases: DelayPhase[]
    busy: boolean
    error: unknown
    onSubmit: (input: DelayInput) => void
    onClose: () => void
}

const emptyValues: DelayValues = { phase: 'DEPARTURE', code: '', minutes: 1, description: '' }

export default function DelayDialog({ delay, allowedPhases, busy, error, onSubmit, onClose }: DelayDialogProps) {
    const { control, register, handleSubmit, formState: { errors } } = useForm<DelayValues>({
        resolver: zodResolver(schema),
        defaultValues: delay
            ? { phase: delay.phase, code: delay.code, minutes: delay.minutes, description: delay.description }
            : { ...emptyValues, phase: allowedPhases[0] ?? 'DEPARTURE' },
    })

    return (
        <Dialog open={!!delay || !busy} keepMounted onClose={busy ? undefined : onClose} maxWidth="sm" fullWidth>
            <DialogTitle>{delay ? 'Correct delay' : 'Register delay'}</DialogTitle>
            <DialogContent>
                <Stack component="form" noValidate id="delay-form" spacing={2} sx={{ pt: 1 }} onSubmit={handleSubmit(onSubmit)}>
                    <Controller
                        name="phase"
                        control={control}
                        render={({ field }) => (
                            <TextField {...field} label="Phase" select disabled={!!delay}>
                                {allowedPhases.map((phase) => <MenuItem key={phase} value={phase}>{PHASE_LABELS[phase]}</MenuItem>)}
                            </TextField>
                        )}
                    />
                    <Controller
                        name="code"
                        control={control}
                        render={({ field }) => (
                            <TextField
                                {...field}
                                label="IATA delay code"
                                select
                                disabled={!!delay}
                                error={!!errors.code}
                                helperText={errors.code?.message ?? 'Choose the code that best describes the delay.'}
                            >
                                <MenuItem value="" disabled>Choose a delay code</MenuItem>
                                {IATA_DELAY_CODES.map(({ code, meaning }) => (
                                    <MenuItem key={code} value={code}>{code} — {meaning}</MenuItem>
                                ))}
                            </TextField>
                        )}
                    />
                    <TextField
                        label="Minutes"
                        type="number"
                        slotProps={{ htmlInput: { min: 1, max: 720 } }}
                        error={!!errors.minutes}
                        helperText={errors.minutes?.message}
                        {...register('minutes', { valueAsNumber: true })}
                    />
                    <TextField
                        label="Description"
                        multiline
                        minRows={2}
                        error={!!errors.description}
                        helperText={errors.description?.message}
                        {...register('description')}
                    />
                    {error != null && <Alert severity="error">{toApiError(error).message}</Alert>}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <SecondaryButton onClick={onClose} disabled={busy}>Cancel</SecondaryButton>
                <PrimaryButton type="submit" form="delay-form" disabled={busy}>
                    {delay ? 'Save correction' : 'Register delay'}
                </PrimaryButton>
            </DialogActions>
        </Dialog>
    )
}
