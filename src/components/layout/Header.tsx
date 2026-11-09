import { AppBar, Box, Button, Chip, Divider, IconButton, Paper, Popper, Toolbar, Typography } from '@mui/material'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff'
import { useContext, useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router'
import { SecurityContext } from '@/context/SecurityContext'
import { ROLES, type Role } from '@/model/User'
import SecondaryButton from '@/components/ui/SecondaryButton'


const ROLE_LABELS: Record<Role,string> = {
    'flight-planner': 'Flight planner',
    'load-planner': 'Load planner',
    admin: 'Admin',
}

export default function Header() {
    const { loggedInUser, logout } = useContext(SecurityContext)
    const [accountOpen, setAccountOpen] = useState(false)
    const [accountAnchor, setAccountAnchor] = useState<HTMLButtonElement | null>(null)
    const [accountCard, setAccountCard] = useState<HTMLDivElement | null>(null)
    const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const appRoles = (loggedInUser?.roles ?? []).filter((role): role is Role =>
        (Object.values(ROLES) as string[]).includes(role),
    )

    function cancelOpen() {
        if (openTimer.current !== undefined) clearTimeout(openTimer.current)
        openTimer.current = undefined
    }

    function cancelClose() {
        if (closeTimer.current !== undefined) clearTimeout(closeTimer.current)
        closeTimer.current = undefined
    }

    function openAccount() {
        cancelOpen()
        cancelClose()
        setAccountOpen(true)
    }

    function scheduleOpen() {
        cancelOpen()
        cancelClose()
        openTimer.current = setTimeout(() => setAccountOpen(true), 80)
    }

    function scheduleClose() {
        cancelOpen()
        cancelClose()
        closeTimer.current = setTimeout(() => setAccountOpen(false), 120)
    }

    useEffect(() => () => {
        cancelOpen()
        cancelClose()
    }, [])

    useEffect(() => {
        if (!accountOpen) return
        function closeOnOutsidePress(event: PointerEvent) {
            const target = event.target as Node
            if (accountAnchor?.contains(target) || accountCard?.contains(target)) return
            setAccountOpen(false)
        }
        document.addEventListener('pointerdown', closeOnOutsidePress)
        return () => document.removeEventListener('pointerdown', closeOnOutsidePress)
    }, [accountAnchor, accountCard, accountOpen])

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

                    {loggedInUser && (
                        <Box
                            sx={{
                                gridArea: 'account',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: { xs: 'space-between', sm: 'flex-end' },
                                flexWrap: 'wrap',
                                gap: 1,
                                minWidth: 0,
                                borderTop: { xs: 1, sm: 0 },
                                borderColor: 'divider',
                                pt: { xs: 1, sm: 0 },
                            }}
                        >
                            <IconButton
                                ref={setAccountAnchor}
                                aria-label="User account"
                                aria-haspopup="dialog"
                                aria-expanded={accountOpen}
                                color="inherit"
                                onMouseEnter={scheduleOpen}
                                onMouseLeave={scheduleClose}
                                onFocus={scheduleOpen}
                                onClick={() => {
                                    cancelOpen()
                                    cancelClose()
                                    setAccountOpen((current) => !current)
                                }}
                            >
                                <AccountCircleOutlinedIcon />
                            </IconButton>
                            <SecondaryButton size="small" onClick={logout}>Log out</SecondaryButton>
                            <Popper
                                open={accountOpen}
                                anchorEl={accountAnchor}
                                placement="bottom-end"
                                modifiers={[{ name: 'offset', options: { offset: [0, 8] } }]}
                                sx={{ zIndex: (theme) => theme.zIndex.tooltip }}
                            >
                                <Paper
                                    ref={setAccountCard}
                                    role="dialog"
                                    aria-label="Account details"
                                    onMouseEnter={openAccount}
                                    onMouseLeave={scheduleClose}
                                    sx={{ p: 2, minWidth: 220 }}
                                >
                                    <Typography variant="caption" color="text.secondary">Signed in as</Typography>
                                    <Typography sx={{ fontWeight: 700 }}>{loggedInUser.name}</Typography>
                                    <Divider sx={{ my: 1.5 }} />
                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.75 }}>
                                        {appRoles.length === 1 ? 'Role' : 'Roles'}
                                    </Typography>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                                        {appRoles.map((role) => (
                                            <Chip key={role} label={ROLE_LABELS[role]} size="small" color="secondary" variant="outlined" />
                                        ))}
                                    </Box>
                                </Paper>
                            </Popper>
                        </Box>
                    )}
                </Toolbar>
            </AppBar>
        </Box>
    )
}
