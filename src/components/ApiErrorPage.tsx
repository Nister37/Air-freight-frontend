import { Link } from 'react-router'
import { toApiError } from '@/utils/apiError'
import ErrorPageView from '@/components/ui/ErrorPageView'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'

const TITLES: Record<number, string> = {
    401: 'Session expired',
    403: 'No access',
    404: 'Not found',
    409: 'Action refused',
    500: 'Server error',
    503: 'Service unavailable',
}

interface ApiErrorPageProps {
    error: unknown
    onRetry?: () => void
}

export default function ApiErrorPage({ error, onRetry }: ApiErrorPageProps) {
    const { status, message } = toApiError(error)
    const title = status === undefined
        ? 'Something went wrong'
        : TITLES[status] ?? (status >= 500 ? 'Server error' : 'Something went wrong')

    return (
        <ErrorPageView
            code={status === undefined ? '!' : String(status)}
            title={title}
            message={message}
            actions={
                <>
                    {onRetry && <PrimaryButton onClick={onRetry}>Try again</PrimaryButton>}
                    <SecondaryButton component={Link} to="/flights">Back to flights</SecondaryButton>
                </>
            }
        />
    )
}
