import { Box } from '@mui/material'

const NOSE = 80
const TAIL = 100
const CELL_W = 44

interface AircraftOutlineProps {
    width: number
    height: number
    hullTop: number
    hullBottom: number
    bodyEnd: number
    doorX: number
}

/** Line drawing, top view: rounded nose with cockpit windows, swept wings running off the edge, tail. Decorative. */
export default function AircraftOutline({ width, height, hullTop, hullBottom, bodyEnd, doorX }: AircraftOutlineProps) {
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
