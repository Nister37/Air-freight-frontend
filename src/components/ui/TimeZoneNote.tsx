import { Stack, Typography } from '@mui/material'
import ScheduleIcon from '@mui/icons-material/Schedule'
import { TIME_ZONE_LABEL } from '@/utils/time'

export default function TimeZoneNote() {
    return (
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'text.secondary' }}>
            <ScheduleIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption">All times in {TIME_ZONE_LABEL}</Typography>
        </Stack>
    )
}
