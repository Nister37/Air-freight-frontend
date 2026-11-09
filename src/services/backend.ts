import axios from 'axios'
import { config } from '@/config'

export const backend = axios.create({ baseURL: config.backendUrl, timeout: 15_000 })

export function addAccessTokenToAuthHeader(token: string | undefined) {
    if (token) backend.defaults.headers.common['Authorization'] = `Bearer ${token}`
    else removeAccessTokenFromAuthHeader()
}

export function removeAccessTokenFromAuthHeader() {
    delete backend.defaults.headers.common['Authorization']
}
