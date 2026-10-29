import { Link } from 'react-router'
import ErrorPageView from '@/components/ui/ErrorPageView'
import PrimaryButton from '@/components/ui/PrimaryButton'

export default function NotFoundPage() {
    return (
        <ErrorPageView
            code="404"
            title="Page not found"
            message="This address doesn't lead anywhere. Check the URL or go back to the flights."
            actions={<PrimaryButton component={Link} to="/flights">Back to flights</PrimaryButton>}
        />
    )
}
