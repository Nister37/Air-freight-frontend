import { Paper, Stack, Typography } from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import type { CheckKind, LoadCheck } from '../../model/Load'

const CHECK_NAMES: Record<CheckKind, string> = {
    LATERAL_BALANCE: 'Lateral balance',
    OFFLOADING: 'Offloading at destination',
    NOT_ALL_CARGO_LOADED: 'All cargo loaded',
}

interface ChecksPanelProps {
    checks: LoadCheck[]
}

export default function ChecksPanel({ checks }: ChecksPanelProps) {
    // failures first, hard before soft
    const sorted = [...checks].sort(
        (a, b) => Number(a.passed) - Number(b.passed) || Number(a.severity === 'SOFT') - Number(b.severity === 'SOFT'),
    )

    return (
        <Paper sx={{ p: 2, flex: 1 }}>
            <Typography variant="h6" gutterBottom>
                Load checks
            </Typography>
            {sorted.length === 0 ? (
                <Typography color="text.secondary">
                    No checks have run yet. They run automatically after every change, or on demand.
                </Typography>
            ) : (
                <Stack spacing={1.5}>
                    {sorted.map((check) => {
                        const blocking = !check.passed && check.severity === 'HARD'
                        return (
                            <Stack key={check.kind} direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                                {check.passed ? (
                                    <CheckCircleIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                                ) : (
                                    <CancelIcon fontSize="small" sx={{ color: blocking ? 'error.main' : 'text.primary' }} />
                                )}
                                <Stack spacing={0.25}>
                                    <Typography sx={{ fontWeight: 600, color: blocking ? 'error.main' : 'text.primary' }}>
                                        {CHECK_NAMES[check.kind]}
                                        <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                            {check.severity === 'HARD' ? 'hard' : 'soft (warning)'} · {check.passed ? 'passes' : 'fails'}
                                        </Typography>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">{check.explanation}</Typography>
                                </Stack>
                            </Stack>
                        )
                    })}
                </Stack>
            )}
        </Paper>
    )
}