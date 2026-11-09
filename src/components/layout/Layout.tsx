import { Suspense } from 'react'
import { Box, Container } from '@mui/material'
import { Outlet, useLocation } from 'react-router'
import Header from './Header'
import Footer from './Footer'
import ErrorBoundary from '@/components/ErrorBoundary'
import LoadingState from '@/components/ui/LoadingState'

export default function Layout() {
    const location = useLocation()
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Header />
            <Container component="main" maxWidth="xl" sx={{ flex: 1, py: 3 }}>
                <ErrorBoundary key={location.pathname}>
                    <Suspense fallback={<LoadingState message="Loading page…" />}>
                        <Outlet />
                    </Suspense>
                </ErrorBoundary>
            </Container>
            <Footer />
        </Box>
    )
}
