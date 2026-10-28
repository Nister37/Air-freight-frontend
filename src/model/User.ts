export const ROLES = {
    flightPlanner: 'flight-planner',
    loadPlanner: 'load-planner',
    admin: 'admin',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

export interface User {
    name: string
    roles: string[]
}