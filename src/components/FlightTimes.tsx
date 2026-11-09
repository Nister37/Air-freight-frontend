import { Box, Divider, Stack, Typography } from '@mui/material'
import { differs, formatDateTime } from '@/utils/time'
import type { Flight } from '@/model/Flight'

interface FlightTimesProps {
    flight: Flight
    compact?: boolean
}

interface TimeColumnProps {
    label: string
    scheduled: string
    estimated: string
    actual: string | null
    compact: boolean
}

function TimeColumn({ label, scheduled, estimated, actual, compact }: TimeColumnProps) {
    return (
        <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="overline" color="text.secondary">{label}</Typography>
            <Stack spacing={compact ? 0.25 : 0.75}>
                <Typography variant="body2">
                    <Typography component="span" color="text.secondary">Scheduled: </Typography>
                    {formatDateTime(scheduled)}
                </Typography>
                {differs(scheduled, estimated) ? (
                    <Typography variant="body2" color="secondary.main">
                        <Typography component="span" color="text.secondary">Estimated: </Typography>
                        {formatDateTime(estimated)}
                    </Typography>
                ) : null}
                <Typography variant="body2">
                    <Typography component="span" color="text.secondary">Actual: </Typography>
                    {formatDateTime(actual)}
                </Typography>
            </Stack>
        </Box>
    )
}

export default function FlightTimes({ flight, compact = false }: FlightTimesProps) {
    return (
        <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={compact ? 1.5 : 3}
            divider={<Divider orientation="vertical" flexItem />}
        >
            <TimeColumn
                label="Departure"
                scheduled={flight.scheduledDeparture}
                estimated={flight.estimatedDeparture}
                actual={flight.actualDeparture}
                compact={compact}
            />
            <TimeColumn
                label="Arrival"
                scheduled={flight.scheduledArrival}
                estimated={flight.estimatedArrival}
                actual={flight.actualArrival}
                compact={compact}
            />
        </Stack>
    )
}
