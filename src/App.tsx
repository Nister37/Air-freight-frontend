import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import RouteGuard from './components/RouteGuard'
import FlightsPage from './pages/FlightsPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
    return (
        <Routes>
            <Route element={<RouteGuard><Layout /></RouteGuard>}>
                <Route index element={<Navigate to="/flights" replace />} />
                <Route path="flights" element={<FlightsPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    )
}