import { Box, Checkbox, FormControlLabel, MenuItem, Paper, Stack, TextField, Tooltip } from '@mui/material'
import { type MouseEvent, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import { currentUtcDate } from '@/utils/time'
import { STATUS_LABELS, type FlightSearch, type FlightStatus } from '@/model/Flight'

interface FlightSearchFormProps {
    search: FlightSearch
    onSearch: (search: FlightSearch) => void
    onReset: () => void
}

interface SearchValues {
    date: string
    allDates: boolean
    number: string
    departureAirport: string
    arrivalAirport: string
    status: '' | FlightStatus
}

function toDefaults(search: FlightSearch): SearchValues {
    return {
        date: search.date ?? '',
        allDates: search.allDates ?? false,
        number: search.number ?? '',
        departureAirport: search.departureAirport ?? '',
        arrivalAirport: search.arrivalAirport ?? '',
        status: search.status ?? '',
    }
}

export default function FlightSearchForm({ search, onSearch, onReset }: FlightSearchFormProps) {
    const { control, register, handleSubmit, reset } = useForm<SearchValues>({ defaultValues: toDefaults(search) })
    const allDates = useWatch({ control, name: 'allDates' })
    const [statusMenuOpen, setStatusMenuOpen] = useState(false)
    const [statusHintOpen, setStatusHintOpen] = useState(false)
    const [statusHintSuppressed, setStatusHintSuppressed] = useState(false)

    function submit(values: SearchValues) {
        onSearch({
            date: values.allDates ? undefined : values.date,
            allDates: values.allDates || undefined,
            number: values.number.trim().toUpperCase() || undefined,
            departureAirport: values.departureAirport.trim().toUpperCase() || undefined,
            arrivalAirport: values.arrivalAirport.trim().toUpperCase() || undefined,
            status: values.status || undefined,
        })
    }

    function clear(event: MouseEvent<HTMLButtonElement>) {
        event.preventDefault()
        reset({ date: currentUtcDate(), allDates: false, number: '', departureAirport: '', arrivalAirport: '', status: '' })
        onReset()
    }

    return (
        <Paper component="form" onSubmit={handleSubmit(submit)} sx={{ p: 2 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ alignItems: { md: 'center' } }}>
                <Stack direction={{ xs: 'column', sm: 'row', md: 'column', lg: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' } }}>
                    <Tooltip title="Scheduled departure date in UTC, for example 2026-10-28." enterDelay={250} arrow>
                        <TextField
                            label="Date"
                            type="date"
                            size="small"
                            disabled={allDates}
                            required={!allDates}
                            slotProps={{ inputLabel: { shrink: true } }}
                            {...register('date')}
                        />
                    </Tooltip>
                    <Tooltip title="Show flights from every scheduled departure date." enterDelay={250} arrow>
                        <FormControlLabel
                            control={<Checkbox size="small" {...register('allDates')} />}
                            label="All dates"
                            sx={{ mr: 0, whiteSpace: 'nowrap' }}
                        />
                    </Tooltip>
                </Stack>
                <Tooltip title="Exact flight number, for example HJ9001." enterDelay={250} arrow>
                    <TextField label="Flight number" size="small" slotProps={{ htmlInput: { maxLength: 8 } }} {...register('number')} />
                </Tooltip>
                <Tooltip title="Three-letter departure airport code, for example BRU." enterDelay={250} arrow>
                    <TextField label="From" size="small" slotProps={{ htmlInput: { maxLength: 3 } }} {...register('departureAirport')} />
                </Tooltip>
                <Tooltip title="Three-letter arrival airport code, for example ATH." enterDelay={250} arrow>
                    <TextField label="To" size="small" slotProps={{ htmlInput: { maxLength: 3 } }} {...register('arrivalAirport')} />
                </Tooltip>
                <Box
                    onMouseLeave={() => {
                        setStatusHintOpen(false)
                        if (!statusMenuOpen) setStatusHintSuppressed(false)
                    }}
                    sx={{ display: 'inline-flex', minWidth: 140 }}
                >
                    <Tooltip
                        title="Choose Scheduled, Departed or Landed."
                        enterDelay={250}
                        arrow
                        open={statusHintOpen && !statusMenuOpen && !statusHintSuppressed}
                        onOpen={() => {
                            if (!statusMenuOpen && !statusHintSuppressed) setStatusHintOpen(true)
                        }}
                        onClose={() => setStatusHintOpen(false)}
                        disableFocusListener
                        disableHoverListener={statusMenuOpen || statusHintSuppressed}
                    >
                        <TextField
                            label="Status"
                            select
                            size="small"
                            defaultValue={search.status ?? ''}
                            sx={{ minWidth: 140 }}
                            slotProps={{
                                select: {
                                    onOpen: () => {
                                        setStatusMenuOpen(true)
                                        setStatusHintOpen(false)
                                        setStatusHintSuppressed(true)
                                    },
                                    onClose: () => {
                                        setStatusMenuOpen(false)
                                        setStatusHintOpen(false)
                                        setStatusHintSuppressed(true)
                                    },
                                },
                            }}
                            {...register('status')}
                        >
                            <MenuItem value="">All statuses</MenuItem>
                            {(Object.entries(STATUS_LABELS) as [FlightStatus, string][]).map(([value, label]) => (
                                <MenuItem key={value} value={value}>{label}</MenuItem>
                            ))}
                        </TextField>
                    </Tooltip>
                </Box>
                <Stack direction="row" spacing={1}>
                    <PrimaryButton type="submit">Search</PrimaryButton>
                    <SecondaryButton type="button" onClick={clear}>Clear</SecondaryButton>
                </Stack>
            </Stack>
        </Paper>
    )
}
