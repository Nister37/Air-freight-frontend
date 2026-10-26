import { Box, Container } from '@mui/material'
import { Outlet } from 'react-router'
import Header from './Header'
import Footer from './Footer'

export default function Layout() {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <Container component="main" maxWidth="xl" sx={{ flex: 1, py: 3 }}>
                <Outlet />
            </Container>
            <Footer />
        </Box>
    )
}