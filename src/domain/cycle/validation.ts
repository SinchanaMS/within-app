import { isValidDateString } from "@/utils/dates";
import { Period, PeriodRecord } from "./types";

export interface ValidationResult {
    valid: boolean;
    error?: string
}


// === Model Limits ===

export const RECORDING_LIMITS = {
    cycleLength: { min: 1, max: 365 },
    periodDuration: { min: 1, max: 30 },
}

export const MODEL_LIMITS = {
    prediction: {
        cycleLength: { min: 14, max: 60 },
    },
    phaseEstimation: {
        cycleLength: { min: 21, max: 45 },
        periodDuration: { min: 1, max: 10 },
    },
}

/**
 * Validates period dates.
 * - Both dates must be valid YYYY-MM-DD strings
 * - Start date cannot be in the future
 * - End date (if present) cannot be in the future
 * - End date cannot be before start date
 */
export const validatePeriodDates = (period: Period, today: string): ValidationResult => {
    if (!isValidDateString(period.startDate)) {
        return { valid: false, error: 'Invalid start date' }
    }

    if (period.startDate > today) {
        return { valid: false, error: 'Start date cannot be in the future' }
    }


    if (period.endDate !== undefined) {
        if (!isValidDateString(period.endDate)) {
            return { valid: false, error: "Invalid end date" }
        }

        if (period.endDate > today) {
            return { valid: false, error: "End date cannot be in the future" }
        }

        if (period.endDate < period.startDate) {
            return { valid: false, error: "End date cannot be before the start date" }
        }
    }

    return { valid: true }
}


export const checkPeriodOverlap = (newPeriod: Period, existingPeriods: PeriodRecord[], excludeId?: number): ValidationResult => {
    const relevantPeriods = existingPeriods.filter(p => excludeId === undefined || p.id !== excludeId)

    if (relevantPeriods.length === 0) {
        return { valid: true }
    }

    // Case 1: Existing period has unknown end date - cannot determine overlap
    for (const existing of relevantPeriods) {
        if (existing.endDate === undefined) {
            return {
                valid: false,
                error: `Cannot validate: the period starting ${existing.startDate} has no end date. Please add its end date first.`
            }
        }
    }

    // Case 2: New period has unknown end date
    if (newPeriod.endDate === undefined) {
        // check if new start falls within any existing period
        for (const existing of relevantPeriods) {
            if (newPeriod.startDate >= existing.startDate &&
                newPeriod.startDate <= existing.endDate!
            ) {
                return {
                    valid: false,
                    error: `Start date overlaps with period ${existing.startDate} to ${existing.endDate}`
                }
            }
        }

        // Check if any existing period starts after new start (could extend into it)
        const periodStartingAfter = relevantPeriods.filter(p => p.startDate > newPeriod.startDate)

        if (periodStartingAfter.length > 0) {
            const nextPeriod = periodStartingAfter.sort((a, b) => a.startDate.localeCompare(b.startDate))[0]
            return {
                valid: false,
                error: `Cannot validate: this period has no end date and could overlap the period starting ${nextPeriod.startDate}. Please add an end date.`
            }
        }

        return { valid: true }
    }


    // Case 3: Both periods have known dates - standard overlap check
    for (const existing of relevantPeriods) {
        // Ranges overlap if start1 <= end2 AND start2 <= end1
        if (newPeriod.startDate <= existing.endDate! &&
            existing.startDate <= newPeriod.endDate
        ) {
            return {
                valid: false,
                error: `Overlaps with period ${existing.startDate} to ${existing.endDate}`
            }
        }
    }


    return { valid: true }
}

// === Settings Validation ===

export interface SettingsValidationResult {
    valid: boolean
    errors: Record<string, string>
    warnings: Record<string, string>
}

/**
 * Validates cycle settings before saving.
 *
 * - undefined is allowed (means "not provided")
 * - null, NaN, non-integers, zero, negative are rejected
 * - Values outside recording limits are rejected
 * - Values outside model limits produce warnings (accepted but predictions unavailable)
 */
export function validateCycleSettings(
    settings: Partial<import('./types').CycleSettings>
): SettingsValidationResult {
    const errors: Record<string, string> = {}
    const warnings: Record<string, string> = {}

    // Validate providedCycleLength
    if ('providedCycleLength' in settings) {
        const val = settings.providedCycleLength
        if (val !== undefined) {
            if (val === null || !Number.isFinite(val) || !Number.isInteger(val) || val < 1) {
                errors.providedCycleLength = 'Cycle length must be a positive whole number.'
            } else if (val > RECORDING_LIMITS.cycleLength.max) {
                errors.providedCycleLength = `Cycle length must be ${RECORDING_LIMITS.cycleLength.max} days or less.`
            } else if (val < MODEL_LIMITS.prediction.cycleLength.min ||
                val > MODEL_LIMITS.prediction.cycleLength.max) {
                warnings.providedCycleLength = 'Predictions are not available for this cycle length.'
            } else if (val < MODEL_LIMITS.phaseEstimation.cycleLength.min ||
                val > MODEL_LIMITS.phaseEstimation.cycleLength.max) {
                warnings.providedCycleLength = 'Phase estimates are not available for this cycle length.'
            }
        }
    }

    // Validate providedPeriodDuration
    if ('providedPeriodDuration' in settings) {
        const val = settings.providedPeriodDuration
        if (val !== undefined) {
            if (val === null || !Number.isFinite(val) || !Number.isInteger(val) || val < 1) {
                errors.providedPeriodDuration = 'Period duration must be a positive whole number.'
            } else if (val > RECORDING_LIMITS.periodDuration.max) {
                errors.providedPeriodDuration = `Period duration must be ${RECORDING_LIMITS.periodDuration.max} days or less.`
            } else if (val > MODEL_LIMITS.phaseEstimation.periodDuration.max) {
                warnings.providedPeriodDuration = 'Phase estimates are not available for this period duration.'
            }
        }
    }

    // Validate userReportedIrregular
    if ('userReportedIrregular' in settings) {
        const val = settings.userReportedIrregular
        if (typeof val !== 'boolean') {
            errors.userReportedIrregular = 'Invalid value for irregular cycles.'
        }
    }

    return {
        valid: Object.keys(errors).length === 0,
        errors,
        warnings,
    }
}