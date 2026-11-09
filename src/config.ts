// Public browser configuration. Vite replaces overrides when the app is built.
export const config = {
    backendUrl: import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080',
    keycloakUrl: import.meta.env.VITE_KC_URL || 'http://localhost:8380',
    keycloakRealm: import.meta.env.VITE_KC_REALM || 'airfreight',
    keycloakClientId: import.meta.env.VITE_KC_CLIENT_ID || 'airfreight-web',
}
