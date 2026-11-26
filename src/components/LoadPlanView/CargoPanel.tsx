import { Box, ButtonBase, Paper, Stack, Typography } from '@mui/material'
import type { Uld } from '@/model/Load'
import { monoFont } from '@/theme'
import { useLoadSelection } from '@/stores/loadSelectionStore'

interface CargoPanelProps {
    unplacedUlds: Uld[]
    placedUlds: Uld[]
    flightDestination: string
    problems: Set<string>
    onSelect?: (code: string) => void
}

export default function CargoPanel({ unplacedUlds, placedUlds, flightDestination, problems, onSelect }: CargoPanelProps) {
    const selectedCode = useLoadSelection((state) => state.selectedCode)
    const card = (uld: Uld) => (
        <UldCard
            key={uld.code}
            uld={uld}
            forDestination={uld.destination === flightDestination}
            problem={problems.has(uld.code)}
            selected={uld.code === selectedCode}
            onClick={onSelect ? () => onSelect(uld.code) : undefined}
        />
    )

    return (
        <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <Typography variant="h6" gutterBottom>
                Cargo
            </Typography>
            <Box sx={{ overflowY: 'auto', flex: 1, minHeight: 0, maxHeight: { xs: 400, lg: 'none' }, pr: 0.5 }}>
                <SectionTitle text={`Without a position (${unplacedUlds.length})`} />
                {unplacedUlds.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Every booked ULD has a position on the deck.
                    </Typography>
                ) : (
                    <Stack spacing={1} sx={{ mb: 2 }}>{unplacedUlds.map(card)}</Stack>
                )}

                <SectionTitle text={`On the deck (${placedUlds.length})`} />
                {placedUlds.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">No ULD has a position yet.</Typography>
                ) : (
                    <Stack spacing={1}>{placedUlds.map(card)}</Stack>
                )}
            </Box>
        </Paper>
    )
}

interface SectionTitleProps {
    text: string
}

function SectionTitle({ text }: SectionTitleProps) {
    return (
        <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            {text}
        </Typography>
    )
}

interface UldCardProps {
    uld: Uld
    forDestination: boolean
    problem: boolean
    selected: boolean
    onClick?: () => void
}

function UldCard({ uld, forDestination, problem, selected, onClick }: UldCardProps) {
    const tone = forDestination ? 'secondary.main' : 'grey.300'
    return (
        <ButtonBase
            onClick={onClick}
            disableRipple={!onClick}
            tabIndex={onClick ? 0 : -1}
            sx={{
                width: '100%',
                justifyContent: 'flex-start',
                gap: 1.5,
                px: 1.5,
                py: 1,
                borderRadius: 2,
                border: 1,
                borderColor: selected ? 'primary.main' : problem ? 'error.main' : 'divider',
                bgcolor: selected ? 'action.selected' : 'transparent',
                cursor: onClick ? 'pointer' : 'default',
                textAlign: 'left',
            }}
        >
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: tone, flexShrink: 0 }} />
            <Typography sx={{ fontFamily: monoFont, fontSize: 12, width: 26, color: 'text.secondary' }}>{uld.position ?? '—'}</Typography>
            <Typography sx={{ fontFamily: monoFont, fontSize: 13, flex: 1 }}>{uld.code}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                {uld.weight.toLocaleString('nl-BE')} {uld.unit.toLowerCase()}
            </Typography>
            <Box sx={{ bgcolor: tone, color: 'common.black', px: 1, py: 0.25, borderRadius: 1, fontSize: 11, fontWeight: 700 }}>
                {uld.destination}
            </Box>
        </ButtonBase>
    )
}
