import { useContext, useEffect, type PropsWithChildren } from 'react'
import { SecurityContext } from '@/providers/SecurityContext'
import LoadingState from '@/components/ui/LoadingState'

export default function RouteGuard({ children }: PropsWithChildren) {
    const { isInitialised, isAuthenticated, login } = useContext(SecurityContext)

    useEffect(() => {
        if (isInitialised && !isAuthenticated) login()
    }, [isInitialised, isAuthenticated, login])

    if (!isAuthenticated) return <LoadingState message="Signing you in…" />
    return children
}
