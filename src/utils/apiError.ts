import { ZodError } from 'zod'
import { isAxiosError } from 'axios'

export interface ApiErrorInfo {
    status: number | undefined // undefined = no response (backend down / network)
    message: string
}

export function toApiError(error: unknown): ApiErrorInfo {
    if (error instanceof ZodError) {
        return { status: undefined, message: 'The server returned unexpected data. Please retry or report this problem.' }
    }
    if (isAxiosError<{ detail?: string }>(error)) {
        const status = error.response?.status
        const detail = error.response?.data?.detail
        if (detail) return { status, message: detail }
        if (status === undefined) return { status, message: 'The server cannot be reached. Check your connection and try again.' }
        if (status === 401) return { status, message: 'Your session has expired. Please log in again.' }
        if (status === 403) return { status, message: 'You do not have permission for this.' }
        if (status === 404) return { status, message: 'This could not be found.' }
        if (status >= 500) return { status, message: 'The server had a problem. Try again in a moment.' }
        return { status, message: `Request failed (${status}).` }
    }
    return { status: undefined, message: 'Something went wrong.' }
}