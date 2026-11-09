import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import Layout from '@/components/layout/Layout'
import RouteGuard from '@/components/RouteGuard'

const FlightsPage = lazy(() => import('@/pages/FlightsPage'))
const FlightDetailPage = lazy(() => import('@/pages/FlightDetailPage'))
const LoadPlanPage = lazy(() => import('@/pages/LoadPlanPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

export default function App() {
    return (
        <Routes>
            <Route element={<RouteGuard><Layout /></RouteGuard>}>
                <Route index element={<Navigate to="/flights" replace />} />
                <Route path="flights" element={<FlightsPage />} />
                <Route path="flights/:number/:date/:airport" element={<FlightDetailPage />} />
                <Route path="flights/:number/:date/:airport/load" element={<LoadPlanPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    )
}
