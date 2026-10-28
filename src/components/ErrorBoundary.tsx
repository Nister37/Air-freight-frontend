import { Component, type ErrorInfo, type ReactNode } from 'react'
import ErrorPageView from '@/components/ui/ErrorPageView'
import PrimaryButton from '@/components/ui/PrimaryButton'

interface ErrorBoundaryProps {
    children: ReactNode
}

interface ErrorBoundaryState {
    hasError: boolean
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    state: ErrorBoundaryState = { hasError: false }

    static getDerivedStateFromError(): ErrorBoundaryState {
        return { hasError: true }
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('Unexpected error', error, info.componentStack)
    }

    render() {
        if (this.state.hasError) {
            return (
                <ErrorPageView
                    code="500"
                    title="Something broke"
                    message="An unexpected error occurred on this page. Reload to try again."
                    actions={<PrimaryButton onClick={() => window.location.reload()}>Reload</PrimaryButton>}
                />
            )
        }
        return this.props.children
    }
}
