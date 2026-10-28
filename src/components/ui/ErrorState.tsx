import { Stack, Typography } from '@mui/material'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined'
import { toApiError } from '@/utils/apiError'
import PrimaryButton from './PrimaryButton'

interface ErrorStateProps {
    error: unknown
    onRetry?: () => void
}

export default function ErrorState({ error, onRetry }: ErrorStateProps) {
    const { message } = toApiError(error)
    return (
        <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 8 }}>
            <ErrorOutlineIcon color="error" sx={{ fontSize: 48 }} />
            <Typography variant="h6">Something went wrong</Typography>
            <Typography color="text.secondary">{message}</Typography>
            {onRetry && <PrimaryButton onClick={onRetry}>Try again</PrimaryButton>}
        </Stack>
    )
}
