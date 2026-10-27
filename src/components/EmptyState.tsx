import { Stack, Typography } from '@mui/material'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'


interface EmptyStateProps {
    title: string
    reason: string
}


export default function EmptyState({title, reason}: EmptyStateProps) {
    return (
        <Stack spacing={1} sx={{ alignItems: 'center', textAlign: 'center', py: 8 }}>
            <InboxOutlinedIcon sx={{ fontSize: 48, color: 'text.secondary'}} />
                <Typography variant={"h6"}>{title}</Typography>
                <Typography color={"text.secondary"}>{reason}</Typography>\
        </Stack>
    )
}