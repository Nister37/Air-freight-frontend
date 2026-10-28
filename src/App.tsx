import { Navigate, Route, Routes } from 'react-router'
import Layout from '@/components/layout/Layout'
import RouteGuard from '@/components/RouteGuard'
import FlightsPage from '@/pages/FlightsPage'
import NotFoundPage from '@/pages/NotFoundPage'
import LoadPlanPage from '@/pages/LoadPlanPage'
export default function App() {
    return (
        <Routes>
            <Route element={<RouteGuard><Layout /></RouteGuard>}>
                <Route index element={<Navigate to="/flights" replace />} />
                <Route path="flights" element={<FlightsPage />} />
                <Route path="flights/:number/:date/:airport/load" element={<LoadPlanPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    )
}
