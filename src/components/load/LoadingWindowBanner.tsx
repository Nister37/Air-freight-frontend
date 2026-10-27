import { Stack, Typography } from '@mui/material'
import ScheduleIcon from '@mui/icons-material/Schedule'
import { formatDateTime } from '../../utils/time'

interface LoadingWindowBannerProps {
    windowOpen: boolean
    finalised: boolean
    opensAt: string
    closesAt: string
}

export default function LoadingWindowBanner({ windowOpen, finalised, opensAt, closesAt }: LoadingWindowBannerProps) {
    const text = finalised
        ? 'This load is final and read-only.'
        : windowOpen
            ? `Loading window open · closes ${formatDateTime(closesAt)}`
            : `Loading window closed · open from ${formatDateTime(opensAt)} until ${formatDateTime(closesAt)}`
    const color = !finalised && !windowOpen ? 'error.main' : 'text.primary'

    return (
        <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', color, border: 1, borderColor: 'divider', borderRadius: 3, px: 2, py: 1.25 }}
        >
            <ScheduleIcon fontSize="small" />
            <Typography sx={{ color: 'inherit' }}>{text}</Typography>
        </Stack>
    )
}