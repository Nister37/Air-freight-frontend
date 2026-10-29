import { CircularProgress, Stack, Typography } from '@mui/material'

interface LoadingStateProps {
    message?: string
}

export default function LoadingState({ message = 'Loading…' }: LoadingStateProps) {
    return (
        <Stack spacing={2} sx={{ alignItems: 'center', py: 8 }}>
            <CircularProgress color="secondary" />
            <Typography color="text.secondary">{message}</Typography>
        </Stack>
    )
}