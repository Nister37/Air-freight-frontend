import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material'
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff'
import { NavLink } from 'react-router'


export default function Header() {
    return (
        <AppBar
            position="sticky"
            elevation={0}
            sx={{
                bgcolor: 'background.default',
                color: 'text.primary',
                borderBottom: 1,
                borderColor: 'divider',
            }}
        >
            <Toolbar sx={{ gap: 2 }}>
                <Box sx={{ bgcolor: 'secondary.main', color: 'secondary.contrastText', borderRadius: 1.5, p: 0.5, display: 'flex' }}>
                    <FlightTakeoffIcon fontSize="small" />
                </Box>
                <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
                    Air Freight Operations
                </Typography>
                <Button component={NavLink} to="/flights" color="inherit">
                    Flights
                </Button>
            </Toolbar>
        </AppBar>
    )
}