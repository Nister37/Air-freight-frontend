import { AppBar, Box, Button, Chip, Stack, Toolbar, Typography } from '@mui/material'
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff'
import { useContext } from 'react'
import { NavLink } from 'react-router'
import { SecurityContext } from '@/providers/SecurityContext'
import { ROLES, type Role } from '@/types/User'
import SecondaryButton from '@/components/ui/SecondaryButton'


const ROLE_LABELS: Record<Role,string> = {
    'flight-planner': 'Flight planner',
    'load-planner': 'Load planner',
    admin: 'Admin',
}

export default function Header() {
    const { loggedInUser, logout } = useContext(SecurityContext)
    const appRoles = (loggedInUser?.roles ?? []).filter((role): role is Role =>
        (Object.values(ROLES) as string[]).includes(role),
    )

    return (
        <AppBar
            position="sticky"
            elevation={0}
            sx={{ bgcolor: 'background.default', color: 'text.primary', borderBottom: 1, borderColor: 'divider' }}
        >
            <Toolbar sx={{ gap: 2 }}>
                <Box sx={{ bgcolor: 'secondary.main', color: 'secondary.contrastText', borderRadius: 1.5, p: 0.5, display: 'flex' }}>
                    <FlightTakeoffIcon fontSize="small" />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Air Freight Operations
                </Typography>

                <Button component={NavLink} to="/flights" color="inherit">
                    Flights
                </Button>

                <Box sx={{ flexGrow: 1 }} />

                {loggedInUser && (
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                        <Typography variant="body2">{loggedInUser.name}</Typography>
                        {appRoles.map((role) => (
                            <Chip key={role} label={ROLE_LABELS[role]} size="small" color="secondary" variant="outlined" />
                        ))}
                        <SecondaryButton size="small" onClick={logout}>
                            Log out
                        </SecondaryButton>
                    </Stack>
                )}
            </Toolbar>
        </AppBar>
    )
}
