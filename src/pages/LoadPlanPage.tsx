import { useParams } from 'react-router'
import LoadPlan from '@/features/loads/components/LoadPlan'
import NotFoundPage from './NotFoundPage'

export default function LoadPlanPage() {
    const { number, date, airport } = useParams()
    if (!number || !date || !airport) return <NotFoundPage />
    return <LoadPlan flight={{ number, date, airport }} />
}
