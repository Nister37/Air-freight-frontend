import { Chip, Paper, Stack, Typography } from '@mui/material'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { Link } from 'react-router'
import SecondaryButton from '@/components/ui/SecondaryButton'
import TimeZoneNote from '@/components/ui/TimeZoneNote'
import { monoFont } from '@/theme'
import { flightPath, STATUS_LABELS, type Flight } from '@/model/Flight'
import FlightTimes from './FlightTimes'

interface FlightCardProps {
    flight: Flight
}

export default function FlightCard({ flight }: FlightCardProps) {
    return (
        <Paper component="article" sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between' }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                        <Typography variant="h5" sx={{ fontFamily: monoFont }}>{flight.key.airport}</Typography>
                        <ArrowForwardIcon color="action" aria-hidden="true" />
                        <Typography variant="h5" sx={{ fontFamily: monoFont }}>{flight.arrivalAirport}</Typography>
                    </Stack>
                    <Chip label={STATUS_LABELS[flight.status]} color="secondary" size="small" sx={{ alignSelf: 'flex-start' }} />
                </Stack>

                <Stack direction="row" spacing={3}>
                    <Typography variant="body2">
                        <Typography component="span" color="text.secondary">Flight </Typography>
                        <Typography component="span" sx={{ fontFamily: monoFont }}>{flight.key.number}</Typography>
                    </Typography>
                    <Typography variant="body2">
                        <Typography component="span" color="text.secondary">Aircraft </Typography>
                        <Typography component="span" sx={{ fontFamily: monoFont }}>{flight.aircraftRegistration}</Typography>
                    </Typography>
                </Stack>

                <FlightTimes flight={flight} compact />
                <TimeZoneNote />
                <SecondaryButton component={Link} to={flightPath(flight.key)} sx={{ alignSelf: 'flex-start' }}>
                    View flight
                </SecondaryButton>
            </Stack>
        </Paper>
    )
}
