import { Stack, Typography } from '@mui/material'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import type { ReactNode } from 'react'


interface UnavailableReasonProps {
    reason?: string // undefined = action is available
    children: ReactNode
}


export default function UnavailableReason({ reason, children }: UnavailableReasonProps) {
    return (
        <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
            {children}
            {reason && (
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'text.secondary' }}>
                    <InfoOutlinedIcon sx={{ fontSize: 16 }} />
                    <Typography variant="caption">{reason}</Typography>
                </Stack>
            )}
        </Stack>
    )
}