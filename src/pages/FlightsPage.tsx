import { Alert, LinearProgress, Stack, Typography } from '@mui/material'
import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import EmptyState from '@/components/ui/EmptyState'
import ErrorState from '@/components/ui/ErrorState'
import LoadingState from '@/components/ui/LoadingState'
import FlightCard from '@/components/FlightCard'
import FlightSearchForm from '@/components/FlightSearchForm'
import { useFlights } from '@/hooks/useFlights'
import type { FlightSearch, FlightStatus } from '@/model/Flight'
import { flightSearchSchema } from '@/model/flightSchemas'
import { currentUtcDate } from '@/utils/time'

const statuses: FlightStatus[] = ['SCHEDULED', 'DEPARTED', 'LANDED']

export default function FlightsPage() {
    const [params, setParams] = useSearchParams()
    const requestedStatus = params.get('status')
    const requestedDate = params.get('date')
    const allDates = params.get('allDates') === 'true'
    const today = currentUtcDate()
    const search: FlightSearch = {
        date: allDates ? undefined : requestedDate || today,
        allDates: allDates || undefined,
        number: params.get('number') || undefined,
        departureAirport: params.get('departureAirport') || undefined,
        arrivalAirport: params.get('arrivalAirport') || undefined,
        status: statuses.find((status) => status === requestedStatus),
    }
    const parsedSearch = flightSearchSchema.safeParse({ ...search, status: requestedStatus || undefined })
    const flights = useFlights(search, parsedSearch.success)

    useEffect(() => {
        if (allDates || requestedDate) return
        const nextParams = new URLSearchParams(params)
        nextParams.set('date', today)
        setParams(nextParams, { replace: true })
    }, [allDates, params, requestedDate, setParams, today])

    function updateSearch(next: FlightSearch) {
        const nextParams = new URLSearchParams()
        if (next.allDates) nextParams.set('allDates', 'true')
        else if (next.date) nextParams.set('date', next.date)
        if (next.number) nextParams.set('number', next.number)
        if (next.departureAirport) nextParams.set('departureAirport', next.departureAirport)
        if (next.arrivalAirport) nextParams.set('arrivalAirport', next.arrivalAirport)
        if (next.status) nextParams.set('status', next.status)
        setParams(nextParams)
    }

    return (
        <Stack spacing={3}>
            <Stack spacing={0.5}>
                <Typography variant="h4">Flights</Typography>
                <Typography color="text.secondary">Find a flight to view its operational times, delays and load.</Typography>
            </Stack>
            <FlightSearchForm
                key={params.toString()}
                search={search}
                onSearch={updateSearch}
                onReset={() => updateSearch({ date: currentUtcDate() })}
            />

            {!parsedSearch.success && (
                <Alert severity="error">The URL contains an invalid flight filter. Correct the filters above or press Clear.</Alert>
            )}
            {parsedSearch.success && (
                <>
                    {flights.isPending && <LoadingState message="Loading flights…" />}
                    {!flights.isPending && flights.isFetching && (
                        <Stack spacing={1} role="status">
                            <Typography variant="body2" color="text.secondary">Refreshing flights…</Typography>
                            <LinearProgress aria-label="Refreshing flights" />
                        </Stack>
                    )}
                    {flights.isError && <ErrorState error={flights.error} onRetry={() => flights.refetch()} />}
                    {flights.data?.length === 0 && (
                        <EmptyState title="No flights found" reason="Try another date or remove one of the filters." />
                    )}
                    {flights.data && flights.data.length > 0 && (
                        <Stack spacing={2}>
                            <Typography variant="body2" color="text.secondary">
                                {flights.data.length} {flights.data.length === 1 ? 'flight' : 'flights'} found
                            </Typography>
                            {flights.data.map((flight) => <FlightCard key={`${flight.key.number}-${flight.key.date}-${flight.key.airport}`} flight={flight} />)}
                        </Stack>
                    )}
                </>
            )}
        </Stack>
    )
}
