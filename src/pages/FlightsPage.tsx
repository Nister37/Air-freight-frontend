import { Box, Chip, Paper, Stack, Typography } from '@mui/material'
import { monoFont } from '@/theme'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'

export default function FlightsPage() {
    return (
        <Stack spacing={3} sx={{ maxWidth: 480 }}>
            <Typography variant="h4">Flights</Typography>
            <Paper sx={{ p: 3 }}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h3">BRU</Typography>
                    <Chip label="SCHEDULED" color="secondary" size="small" />
                    <Typography variant="h3">ATH</Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 2 }}>
                    <Box>
                        <Typography variant="caption" color="text.secondary">Flight No.</Typography>
                        <Typography sx={{ fontFamily: monoFont }}>HJ9001</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="caption" color="text.secondary">Departure</Typography>
                        <Typography sx={{ fontFamily: monoFont }}>11:00</Typography>
                    </Box>
                </Stack>
            </Paper>
            <Stack direction="row" spacing={2}>
                <PrimaryButton>Primary</PrimaryButton>
                <SecondaryButton>Secondary</SecondaryButton>
            </Stack>
        </Stack>
    )
}
