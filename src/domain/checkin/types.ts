import type { SymptomEntry } from '../symptoms/types'

// Energy level: 1 = very low, 5 = very high
export type EnergyLevel = 1 | 2 | 3 | 4 | 5

// Flow intensity during period
export type FlowLevel = 'light' | 'medium' | 'heavy'

// Domain type — a daily check-in
export interface CheckIn {
    date: string                    // YYYY-MM-DD
    symptoms?: SymptomEntry[]       // undefined = not assessed, [] = explicitly none
    energy?: EnergyLevel            // undefined = not recorded
    flow?: FlowLevel                // undefined = not recorded
    notes?: string                  // max 500 chars
}

// Persistence type
export interface CheckInRecord extends CheckIn {
    id: number
    createdAt: string               // ISO timestamp
    updatedAt: string               // ISO timestamp
}
