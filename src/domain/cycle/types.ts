/* A recorded menstrual period.
Domain type - no database ID or timestamps */
export interface Period {
    startDate: string;  // YYYY-MM-DD
    endDate?: string;   // YYYY-MM-DD
}

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';

/**
 * User-provided cycle information.
 * Domain type — no database ID or timestamps.
 */
export interface CycleSettings {
    providedCycleLength?: number     // in days (eg: 28)
    providedPeriodDuration?: number  // in days (eg: 5)
    userReportedIrregular?: boolean // user indicated cycles are irregular
}

export interface CycleConfidenceResult {
    /** Whether we have enough data to make predictions */
    canPredict: boolean;

    /** Human-readable explanation of uncertainty, if any */
    uncertaintyReason: string | null

    /** How prominently to show predictions */
    displayEmphasis: 'normal' | 'subtle' | 'hidden'

    /** Label to show alongside predictions */
    predictionLabel: 'Predicted' | 'Estimated' | 'Rough estimate' | null
}

export interface PeriodPrediction {
    date: string
    daysUntil: number       // positive: future, negative: overdue
    isOverdue: boolean
    cycleLengthSource: 'provided' | 'calculated'
}


export type PhaseEstimateResult =
    | { success: true, phase: CyclePhase; dayRange: { start: number, end: number } }
    | { success: false, reason: string }



// === Persistence Types (database records) ===

/**
 * Period record as stored in the database.
 * Extends Period with persistence fields.
 */
export interface PeriodRecord extends Period {
    id: number
    createdAt: string      // ISO timestamp
    updatedAt: string      // ISO timestamp
}

/**
 * Cycle settings record as stored in the database.
 * Singleton — always id=1.
 */
export interface CycleSettingsRecord extends CycleSettings {
    id: number             // Always 1
    createdAt: string
    updatedAt: string      // ISO timestamp
}