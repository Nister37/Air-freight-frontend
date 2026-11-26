import { Box, Chip, Divider, Paper, Stack, Typography } from '@mui/material'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import FlightTimes from '@/components/FlightTimes'
import TimeZoneNote from '@/components/ui/TimeZoneNote'
import { STATUS_LABELS, type Flight } from '@/model/Flight'
import { monoFont } from '@/theme'

export default function FlightOverview({ flight }: { flight: Flight }) {
    return (
        <Paper component="header" sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack spacing={2}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ justifyContent: 'space-between' }}>
                    <Box>
                        <Typography variant="overline" color="text.secondary">{flight.key.number}</Typography>
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                            <Typography variant="h3" sx={{ fontFamily: monoFont }}>{flight.key.airport}</Typography>
                            <ArrowForwardIcon aria-hidden="true" />
                            <Typography variant="h3" sx={{ fontFamily: monoFont }}>{flight.arrivalAirport}</Typography>
                        </Stack>
                        <Typography color="text.secondary">Aircraft {flight.aircraftRegistration}</Typography>
                    </Box>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
                        <Chip label={STATUS_LABELS[flight.status]} color="secondary" />
                        <Chip label={flight.finalLoadReceived ? 'Final load received' : 'Final load pending'} variant="outlined" />
                    </Stack>
                </Stack>
                <Divider />
                <FlightTimes flight={flight} />
                <TimeZoneNote />
            </Stack>
        </Paper>

    )
}
