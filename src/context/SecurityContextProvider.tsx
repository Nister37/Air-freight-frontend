import Keycloak from 'keycloak-js'
import { useEffect, useState, type PropsWithChildren } from 'react'
import { config } from '@/config'
import { addAccessTokenToAuthHeader, removeAccessTokenFromAuthHeader } from '@/services/backend'
import type { Role, User } from '@/model/User'
import { SecurityContext } from './SecurityContext'

const keycloak = new Keycloak({
    url: config.keycloakUrl,
    realm: config.keycloakRealm,
    clientId: config.keycloakClientId,
})
let isInitCalled = false

export default function SecurityContextProvider({ children }: PropsWithChildren) {
    const [loggedInUser, setLoggedInUser] = useState<User>()
    const [isInitialised, setIsInitialised] = useState(false)

    useEffect(() => {
        function updateUserFromToken() {
            addAccessTokenToAuthHeader(keycloak.token)
            setLoggedInUser({
                name: keycloak.idTokenParsed?.given_name ?? keycloak.idTokenParsed?.preferred_username ?? '',
                roles: keycloak.tokenParsed?.realm_access?.roles ?? [],
            })
        }
        function clearUser() {
            removeAccessTokenFromAuthHeader()
            setLoggedInUser(undefined)
        }

        keycloak.onAuthSuccess = updateUserFromToken
        keycloak.onAuthRefreshSuccess = updateUserFromToken
        keycloak.onAuthLogout = clearUser
        keycloak.onAuthError = clearUser
        keycloak.onTokenExpired = () => keycloak.updateToken().catch(clearUser)

        if (isInitCalled) return
        isInitCalled = true
        keycloak
            .init({ onLoad: 'check-sso', pkceMethod: 'S256' })
            .catch(clearUser)
            .finally(() => setIsInitialised(true))
    }, [])

    const value = {
        isInitialised,
        isAuthenticated: loggedInUser !== undefined,
        loggedInUser,
        hasRole: (role: Role) => loggedInUser?.roles.includes(role) ?? false,
        login: () => keycloak.login(),
        logout: () => keycloak.logout({ redirectUri: window.location.origin }),
    }

    return <SecurityContext.Provider value={value}>{children}</SecurityContext.Provider>
}
