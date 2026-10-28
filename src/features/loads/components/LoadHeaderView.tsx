import { Chip, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { monoFont } from '@/theme'

interface LoadHeaderViewProps {
    flightNumber: string
    from: string
    to: string
    aircraft: string
    finalised: boolean
    actions?: ReactNode
}

export default function LoadHeaderView({ flightNumber, from, to, aircraft, finalised, actions }: LoadHeaderViewProps) {
    return (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { md: 'center' } }}>
            <Stack spacing={0.5}>
                <Typography variant="overline" color="text.secondary">Load plan</Typography>
                <Stack direction="row" spacing={2} sx={{ alignItems: 'baseline', flexWrap: 'wrap' }}>
                    <Typography variant="h3">{from} → {to}</Typography>
                    <Typography sx={{ fontFamily: monoFont }}>{flightNumber}</Typography>
                    <Typography sx={{ fontFamily: monoFont }} color="text.secondary">{aircraft}</Typography>
                    <Chip size="small" variant="outlined" label={finalised ? 'FINAL' : 'OPEN'} />
                </Stack>
            </Stack>
            {actions && (
                <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
                    {actions}
                </Stack>
            )}
        </Stack>
    )
}
