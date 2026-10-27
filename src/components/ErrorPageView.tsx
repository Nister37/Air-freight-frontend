import { Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { monoFont } from '../theme'

interface ErrorPageViewProps {
    code: string // "404", "403", "500"…
    title: string
    message: string
    actions?: ReactNode
}

export default function ErrorPageView({ code, title, message, actions }: ErrorPageViewProps) {
    return (
        <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 8, maxWidth: 520, mx: 'auto' }}>
            <Typography variant="h2" sx={{ fontFamily: monoFont, color: 'secondary.main' }}>
                {code}
            </Typography>
            <Typography variant="h5">{title}</Typography>
            <Typography color="text.secondary">{message}</Typography>
            {actions && <Stack direction="row" spacing={2}>{actions}</Stack>}
        </Stack>
    )
}