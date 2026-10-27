import { Box, Stack, Typography } from '@mui/material'
import type { Uld } from '../../model/Load'
import { monoFont } from '../../theme'

interface UldTileProps {
    uld: Uld
    forDestination: boolean
    problem?: boolean
    selected?: boolean
    position?: string
}

export default function UldTile({ uld, forDestination, problem = false, selected = false, position }: UldTileProps) {
    return (
        <Box
            sx={(theme) => {
                const palette = (theme.vars ?? theme).palette
                return {
                    width: '100%',
                    height: '100%',
                    borderRadius: 1,
                    px: 0.4,
                    py: 0.4,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    textAlign: 'left',
                    bgcolor: forDestination ? 'secondary.main' : 'grey.300',
                    color: 'common.black',
                    boxShadow: 2,
                    outline: selected ? `2px solid ${palette.primary.main}` : problem ? `2px solid ${palette.error.main}` : 'none',
                    outlineOffset: 2,
                }
            }}
        >
            <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: 8.5, fontWeight: 700, fontFamily: monoFont, opacity: 0.7 }}>{position ?? ''}</Typography>
                <Typography sx={{ fontSize: 8.5, fontWeight: 800 }}>{uld.destination}</Typography>
            </Stack>
            <Box>
                <Typography sx={{ fontFamily: monoFont, fontSize: 10, fontWeight: 800, lineHeight: 1 }}>{uld.code.slice(0, 3)}</Typography>
                <Typography sx={{ fontFamily: monoFont, fontSize: 8.5, lineHeight: 1.2 }}>{uld.code.slice(3)}</Typography>
            </Box>
        </Box>
    )
}