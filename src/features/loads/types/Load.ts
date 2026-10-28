export interface FlightKey{
    number: string
    date: string
    airport: string
}

export type WeightUnit = 'KG' | 'LB'
export type Severity = 'HARD' | 'SOFT'
export type CheckKind = 'LATERAL_BALANCE' | 'OFFLOADING' | 'NOT_ALL_CARGO_LOADED'


export interface Uld {
    code: string
    weight: number
    unit: WeightUnit
    destination: string
    position: string | null // null = booked but not on the deck
}

export interface LoadCheck {
    kind: CheckKind
    severity: Severity
    passed: boolean
    explanation: string
}

export interface FloorPlan {
    noseSlots: string[] // ["A1", "A2", "B1"]
    rows: string[] // ["C", "D", …, "U"], each row has an L and an R position
    tailSlots: string[] // ["X"]
    positions: string[] // all position codes
    doorPosition: string // "RL"
}

export interface Blockage {
    uldCode: string
    position: string
    blockers: { uldCode: string; position: string }[]
}

export interface LoadPlan {
    flight: FlightKey
    aircraft: string
    destination: string
    windowOpensAt: string // backend UTC string; format with utils/time
    windowClosesAt: string
    windowOpen: boolean
    finalised: boolean
    ulds: Uld[]
    placedUlds: Uld[]
    unplacedUlds: Uld[]
    checks: LoadCheck[]
    floorPlan: FloorPlan
    blockages: Blockage[]
}

/** ULD codes involved in an offloading problem: the blocked ones and their blockers. */
export function problemCodes(blockages: Blockage[]): Set<string> {
    return new Set(blockages.flatMap((b) => [b.uldCode, ...b.blockers.map((x) => x.uldCode)]))
}

export function editBlockedReason(plan: LoadPlan, isLoadPlanner: boolean): string | undefined {
    if (!isLoadPlanner) return 'Read-only: only load planners can change the load.'
    if (plan.finalised) return 'Read-only: this load is final.'
    if (!plan.windowOpen) return 'Read-only: the loading window is closed.'
    return undefined
}

export const CHECK_NAMES: Record<CheckKind, string> = {
    LATERAL_BALANCE: 'Lateral balance',
    OFFLOADING: 'Offloading at destination',
    NOT_ALL_CARGO_LOADED: 'All cargo loaded',
}

export function softWarnings(plan: LoadPlan): LoadCheck[] {
    return plan.checks.filter((check) => !check.passed && check.severity === 'SOFT')
}

export function finaliseBlockedReason(plan: LoadPlan): string | undefined {
    if (plan.checks.length === 0) return 'Run the checks before finalising.'
    const failingHard = plan.checks.filter((check) => !check.passed && check.severity === 'HARD').length
    if (failingHard === 1) return 'Fix the failing hard check before finalising.'
    if (failingHard > 1) return `Fix the ${failingHard} failing hard checks before finalising.`
    return undefined
}