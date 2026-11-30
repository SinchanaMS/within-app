export interface Period {
    id?: number;
    startDate: string;  // YYYY-MM-DD
    endDate?: string;   // YYYY-MM-DD
    createdAt: string;  // ISO timestamp
    updatedAt: string;  // ISO timestamp
}

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';

export interface CycleSettings {
    averageCycleLength?: number     // in days (eg: 28)
    averagePeriodDuration?: number  // in days (eg: 5)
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