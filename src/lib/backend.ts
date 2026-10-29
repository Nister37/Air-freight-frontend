import axios from 'axios'

export const backend = axios.create({ baseURL: import.meta.env.VITE_BACKEND_URL, timeout: 15_000 })

export function addAccessTokenToAuthHeader(token: string | undefined) {
    if (token) backend.defaults.headers.common['Authorization'] = `Bearer ${token}`
    else removeAccessTokenFromAuthHeader()
}

export function removeAccessTokenFromAuthHeader() {
    delete backend.defaults.headers.common['Authorization']
}