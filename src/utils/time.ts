import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'

dayjs.extend(utc)
dayjs.extend(timezone)

/** Every time on screen is shown and entered in this zone. */
export const TIME_ZONE = 'Europe/Brussels'
export const TIME_ZONE_LABEL = 'Brussels local time'

/** Current UTC date used by the scheduled-departure-date filter. */
export function currentUtcDate() {
    return dayjs.utc().format('YYYY-MM-DD')
}

/** Current Brussels time for a datetime-local input. */
export function currentLocalInput() {
    return dayjs().tz(TIME_ZONE).format('YYYY-MM-DDTHH:mm')
}

/** Backend string (UTC, no Z) → dayjs in Brussels time. */
export function fromBackend(utcString: string) {
    return dayjs.utc(utcString).tz(TIME_ZONE)
}

/** "14:05" */
export function formatTime(utcString: string | null) {
    return utcString ? fromBackend(utcString).format('HH:mm') : '–'
}

/** "27/10/2026 14:05" */
export function formatDateTime(utcString: string | null) {
    return utcString ? fromBackend(utcString).format('DD/MM/YYYY HH:mm') : '–'
}

/** Brussels input ("2026-10-27T14:05" from a datetime-local field) → backend UTC string. */
export function toBackend(localString: string) {
    return dayjs.tz(localString, TIME_ZONE).utc().format('YYYY-MM-DDTHH:mm:ss')
}

/** True when two backend times differ (e.g. estimated vs scheduled). */
export function differs(a: string, b: string) {
    return !dayjs.utc(a).isSame(dayjs.utc(b))
}

/** Round-trip rejects impossible calendar times and the missing hour at the DST change. */
export function isValidLocalInput(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false
    try {
        return dayjs.tz(value, TIME_ZONE).format('YYYY-MM-DDTHH:mm') === value
    } catch {
        return false
    }
}
