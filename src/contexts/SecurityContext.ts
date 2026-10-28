import { createContext } from 'react'
import type { Role, User } from '../model/User'

export interface SecurityContextValue {
    isInitialised: boolean
    isAuthenticated: boolean
    loggedInUser: User | undefined
    hasRole: (role: Role) => boolean
    login: () => void
    logout: () => void
}

export const SecurityContext = createContext<SecurityContextValue>({
    isInitialised: false,
    isAuthenticated: false,
    loggedInUser: undefined,
    hasRole: () => false,
    login: () => {},
    logout: () => {},
})