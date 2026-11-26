import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material'
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff'
import { NavLink } from 'react-router'
import UserAccount from './UserAccount'

export default function Header() {
    return (
        <Box
            component="header"
            sx={{
                position: 'sticky',
                top: 0,
                zIndex: (theme) => theme.zIndex.appBar,
                bgcolor: 'background.default',
                p: { xs: 1, sm: 2 },
            }}
        >
            <AppBar
                position="static"
                elevation={0}
                sx={{
                    bgcolor: 'background.default',
                    color: 'text.primary',
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 3,
                    overflow: 'hidden',
                }}
            >
                <Toolbar
                    sx={{
                        display: 'grid',
                        gridTemplateAreas: {
                            xs: '"brand navigation" "account account"',
                            sm: '"brand navigation account"',
                        },
                        gridTemplateColumns: {
                            xs: 'minmax(0, 1fr) auto',
                            sm: 'auto auto minmax(0, 1fr)',
                        },
                        columnGap: { xs: 1, sm: 2 },
                        rowGap: 1,
                        py: { xs: 1, sm: 0 },
                    }}
                >
                    <Box sx={{ gridArea: 'brand', display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                        <Box sx={{ bgcolor: 'secondary.main', color: 'secondary.contrastText', borderRadius: 1.5, p: 0.5, display: 'flex', flexShrink: 0 }}>
                            <FlightTakeoffIcon fontSize="small" />
                        </Box>
                        <Typography variant="h6" noWrap sx={{ fontWeight: 700 }}>
                            <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>Air Freight</Box>
                            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Air Freight Operations</Box>
                        </Typography>
                    </Box>

                    <Box component="nav" aria-label="Main navigation" sx={{ gridArea: 'navigation' }}>
                        <Button component={NavLink} to="/flights" color="inherit">
                            Flights
                        </Button>
                    </Box>

                    <UserAccount />
                </Toolbar>
            </AppBar>
        </Box>
    )
}
