import { Box, Chip, Divider, IconButton, Paper, Popper, Typography } from '@mui/material'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import { useContext, useEffect, useRef, useState } from 'react'
import { SecurityContext } from '@/context/SecurityContext'
import { ROLES, type Role } from '@/model/User'
import SecondaryButton from '@/components/ui/SecondaryButton'

const ROLE_LABELS: Record<Role, string> = {
    'flight-planner': 'Flight planner',
    'load-planner': 'Load planner',
    admin: 'Admin',
}

export default function UserAccount() {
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
        function closeOnEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setAccountOpen(false)
                accountAnchor?.focus()
            }
        }
        document.addEventListener('keydown', closeOnEscape)
        document.addEventListener('pointerdown', closeOnOutsidePress)
        return () => {
            document.removeEventListener('pointerdown', closeOnOutsidePress)
            document.removeEventListener('keydown', closeOnEscape)
        }
    }, [accountAnchor, accountCard, accountOpen])

    if (!loggedInUser) return null
    return (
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
    )
}
