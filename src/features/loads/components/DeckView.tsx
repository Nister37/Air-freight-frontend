import { Box, ButtonBase, Paper, Stack, Tooltip, Typography } from '@mui/material'
import { problemCodes, type Blockage, type FloorPlan, type Uld } from '../types/Load'
import { monoFont } from '@/theme'
import UldTile from './UldTile'

const CELL_W = 44
const CELL_H = 52
const COL_GAP = 4
const ROW_GAP = 10
const NOSE = 80 // fuselage in front of the first position
const TAIL = 100 // fuselage behind the last position
const HULL_PAD = 16 // space between the positions and the fuselage line
const WING = 90 // space above/below the fuselage where the wings run off

interface DeckViewProps {
    floorPlan: FloorPlan
    placedUlds: Uld[]
    flightDestination: string
    blockages: Blockage[]
    aircraft: string
    selectedCode?: string
    onCellClick?: (position: string, uld: Uld | undefined) => void
}

export default function DeckView({
                                     floorPlan,
                                     placedUlds,
                                     flightDestination,
                                     blockages,
                                     aircraft,
                                     selectedCode,
                                     onCellClick,
                                 }: DeckViewProps) {
    const { noseSlots, rows, tailSlots, doorPosition } = floorPlan

    // derived from props on every render, no state needed
    const uldAt = new Map(placedUlds.map((uld) => [uld.position as string, uld]))
    const problems = problemCodes(blockages)

    // geometry: the drawing is computed from the same numbers as the grid
    const columnCount = noseSlots.length + rows.length + tailSlots.length
    const gridWidth = columnCount * CELL_W + (columnCount - 1) * COL_GAP
    const gridHeight = 2 * CELL_H + ROW_GAP
    const hullTop = WING
    const hullBottom = WING + gridHeight + 2 * HULL_PAD
    const width = NOSE + gridWidth + TAIL
    const height = hullBottom + WING
    // door "RL" = row R, left lane (bottom edge of the fuselage)
    const doorX = NOSE + (noseSlots.length + rows.indexOf(doorPosition.slice(0, -1))) * (CELL_W + COL_GAP)

    function cell(position: string, gridColumn: number, gridRow: string) {
        const uld = uldAt.get(position)
        return (
            <DeckCell
                key={position}
                position={position}
                uld={uld}
                forDestination={uld?.destination === flightDestination}
                problem={uld ? problems.has(uld.code) : false}
                selected={uld !== undefined && uld.code === selectedCode}
                gridColumn={gridColumn}
                gridRow={gridRow}
                onClick={onCellClick ? () => onCellClick(position, uld) : undefined}
            />
        )
    }

    return (
        <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Typography variant="h6">Load plan</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontFamily: monoFont }}>
                    {aircraft} · main deck · top view
                </Typography>
            </Stack>

            <Box sx={{ overflowX: 'auto', flex: 1, display: 'flex', alignItems: 'center' }}>
                <Box sx={{ position: 'relative', width, height, mx: 'auto', flexShrink: 0, overflow: 'hidden' }}>
                    <AircraftOutline width={width} height={height} hullTop={hullTop} hullBottom={hullBottom} bodyEnd={NOSE + gridWidth} doorX={doorX} />
                    <Box
                        sx={{
                            position: 'absolute',
                            left: NOSE,
                            top: hullTop + HULL_PAD,
                            display: 'grid',
                            gridTemplateColumns: `repeat(${columnCount}, ${CELL_W}px)`,
                            gridTemplateRows: `${CELL_H}px ${CELL_H}px`,
                            columnGap: `${COL_GAP}px`,
                            rowGap: `${ROW_GAP}px`,
                        }}
                    >
                        {noseSlots.map((slot, i) => cell(slot, i + 1, '1 / span 2'))}
                        {rows.flatMap((row, i) => [
                            cell(`${row}R`, noseSlots.length + i + 1, '1'),
                            cell(`${row}L`, noseSlots.length + i + 1, '2'),
                        ])}
                        {tailSlots.map((slot, i) => cell(slot, noseSlots.length + rows.length + i + 1, '1 / span 2'))}
                    </Box>
                </Box>
            </Box>

            <DeckLegend flightDestination={flightDestination} />

            {blockages.length > 0 && (
                <Stack spacing={0.5} sx={{ mt: 1, color: 'error.main' }}>
                    {blockages.map((blockage) => (
                        <Typography key={blockage.uldCode} variant="body2" sx={{ color: 'inherit' }}>
                            {blockage.uldCode} on {blockage.position} cannot reach the door: blocked by{' '}
                            {blockage.blockers.map((b) => `${b.uldCode} on ${b.position}`).join(', ')}.
                        </Typography>
                    ))}
                </Stack>
            )}
        </Paper>
    )
}

interface AircraftOutlineProps {
    width: number
    height: number
    hullTop: number
    hullBottom: number
    bodyEnd: number
    doorX: number
}

/** Line drawing, top view: rounded nose with cockpit windows, swept wings running off the edge, tail. Decorative. */
function AircraftOutline({ width, height, hullTop, hullBottom, bodyEnd, doorX }: AircraftOutlineProps) {
    const cy = (hullTop + hullBottom) / 2
    const r = (hullBottom - hullTop) / 2
    const span = bodyEnd - NOSE

    const hull = `M ${NOSE} ${hullTop}
    L ${bodyEnd} ${hullTop}
    C ${bodyEnd + TAIL * 0.6} ${hullTop}, ${width - 8} ${cy - r * 0.35}, ${width - 4} ${cy}
    C ${width - 8} ${cy + r * 0.35}, ${bodyEnd + TAIL * 0.6} ${hullBottom}, ${bodyEnd} ${hullBottom}
    L ${NOSE} ${hullBottom}
    C ${NOSE * 0.35} ${hullBottom}, 4 ${cy + r * 0.6}, 4 ${cy}
    C 4 ${cy - r * 0.6}, ${NOSE * 0.35} ${hullTop}, ${NOSE} ${hullTop} Z`
    const cockpit = `M ${NOSE * 0.55} ${cy - r * 0.55} Q ${NOSE * 0.2} ${cy} ${NOSE * 0.55} ${cy + r * 0.55}`

    const root = NOSE + span * 0.38
    const chord = span * 0.22
    const wing = (tipY: number) =>
        `${root},${cy} ${root + span * 0.3},${tipY} ${root + span * 0.3 + 40},${tipY} ${root + chord},${cy}`
    const stabiliser = (tipY: number) =>
        `${bodyEnd - 10},${cy} ${bodyEnd + 40},${tipY} ${bodyEnd + 62},${tipY} ${bodyEnd + TAIL * 0.6},${cy}`

    return (
        <Box
            component="svg"
            viewBox={`0 0 ${width} ${height}`}
            aria-hidden
            sx={{
                position: 'absolute',
                inset: 0,
                width,
                height,
                '& .line': {
                    fill: 'var(--mui-palette-background-paper)',
                    stroke: 'var(--mui-palette-text-secondary)',
                    strokeOpacity: 0.45,
                    strokeWidth: 1.25,
                },
            }}
        >
            {/* wings and stabilisers first: the fuselage is drawn over their roots */}
            <polygon className="line" points={wing(-60)} />
            <polygon className="line" points={wing(height + 60)} />
            <polygon className="line" points={stabiliser(hullTop - 50)} />
            <polygon className="line" points={stabiliser(hullBottom + 50)} />
            <path className="line" d={hull} />
            <path
                d={cockpit}
                fill="none"
                strokeWidth={5}
                strokeLinecap="round"
                strokeDasharray="7 6"
                style={{ stroke: 'var(--mui-palette-text-secondary)', strokeOpacity: 0.6 }}
            />
            <rect x={doorX} y={hullBottom - 2} width={CELL_W} height={4} rx={2} style={{ fill: 'var(--mui-palette-text-primary)' }} />
            <text x={doorX + CELL_W / 2} y={hullBottom + 16} textAnchor="middle" style={{ fill: 'var(--mui-palette-text-secondary)', fontSize: 10 }}>
                door
            </text>
        </Box>
    )
}

interface DeckCellProps {
    position: string
    uld: Uld | undefined
    forDestination: boolean
    problem: boolean
    selected: boolean
    gridColumn: number
    gridRow: string
    onClick?: () => void
}

function DeckCell({ position, uld, forDestination, problem, selected, gridColumn, gridRow, onClick }: DeckCellProps) {
    const label = uld
        ? `${uld.code} on ${position} · ${uld.weight.toLocaleString('nl-BE')} ${uld.unit.toLowerCase()} · to ${uld.destination}`
        : `${position} · free`

    return (
        <Tooltip title={label}>
            <ButtonBase
                onClick={onClick}
                disableRipple={!onClick}
                tabIndex={onClick ? 0 : -1}
                aria-label={label}
                sx={{ gridColumn, gridRow, borderRadius: 1, cursor: onClick ? 'pointer' : 'default' }}
            >
                {uld ? (
                    <UldTile uld={uld} forDestination={forDestination} problem={problem} selected={selected} position={position} />
                ) : (
                    <Box
                        sx={{
                            width: '100%',
                            height: '100%',
                            borderRadius: 1,
                            border: '1px dashed',
                            borderColor: 'divider',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Typography sx={{ fontFamily: monoFont, fontSize: 9, color: 'text.secondary' }}>{position}</Typography>
                    </Box>
                )}
            </ButtonBase>
        </Tooltip>
    )
}

interface DeckLegendProps {
    flightDestination: string
}

function DeckLegend({ flightDestination }: DeckLegendProps) {
    const item = (swatch: object, text: string) => (
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Box sx={{ width: 12, height: 12, borderRadius: 0.5, ...swatch }} />
            <Typography variant="caption" color="text.secondary">{text}</Typography>
        </Stack>
    )
    return (
        <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', rowGap: 0.5, mt: 1 }}>
            {item({ bgcolor: 'secondary.main' }, `For ${flightDestination}: unload here`)}
            {item({ bgcolor: 'grey.300' }, 'Other destination: stays on board')}
            {item({ border: 2, borderColor: 'error.main' }, 'Problem (see below)')}
        </Stack>
    )
}
