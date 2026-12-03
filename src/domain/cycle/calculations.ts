import { addDays, daysBetween } from "@/utils/dates";
import { CycleSettings, Period, PeriodPrediction, PeriodRecord, PhaseEstimateResult } from "./types";
import { MODEL_LIMITS } from "./validation";

export const getLastPeriodStart = (periods: Period[]): string | null => {
    if (periods.length === 0) return null

    const sorted = [...periods].sort((a, b) => b.startDate.localeCompare(a.startDate))
    return sorted[0].startDate
}


/**
 * Calculate the current cycle day (1-indexed).
 * Day 1 = first day of most recent period.
 *
 * Returns null if no periods exist.
 */
export const calculateCycleDay = (periods: Period[], today: string): number | null => {
    const lastStart = getLastPeriodStart(periods)

    if (!lastStart) return null

    // Days since last period started (0 = same day)
    const daysSinceStart = daysBetween(lastStart, today)

    // Cycle day is 1-indexed
    return daysSinceStart + 1
}


/**
 * Calculate intervals between consecutive period starts.
 *
 * Example: 3 periods = 2 intervals
 *
 * - Sorts periods chronologically
 * - Removes duplicate start dates (keeps first)
 * - Returns array of day counts
 */
export const calculateCycleIntervals = (periods: Period[]): number[] => {
    if (periods.length < 2) return []

    // sort chronologically (ascending by startDate)
    const sorted = [...periods].sort((a, b) => a.startDate.localeCompare(b.startDate))

    // remove duplicates (keep first occurrence of each start date)
    const deduplicated: Period[] = []
    const seenDates = new Set<string>()
    for (const p of sorted) {
        if (!seenDates.has(p.startDate)) {
            seenDates.add(p.startDate)
            deduplicated.push(p)
        }
    }

    if (deduplicated.length < 2) return []

    // calculate intervals between consecutive periods
    const intervals: number[] = []
    for (let i = 1; i < deduplicated.length; i++) {
        const interval = daysBetween(
            deduplicated[i - 1].startDate,
            deduplicated[i].startDate
        )
        intervals.push(interval)
    }

    return intervals
}


/**
 * Calculate sample standard deviation of intervals.
 * Returns undefined if fewer than 2 intervals.
 *
 * Uses sample SD (n-1 denominator) because we're estimating
 * population variability from a sample.
 */
export const calculateIntervalVariability = (intervals: number[]): number | undefined => {
    if (intervals.length < 2) return undefined

    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length
    const squareDiffs = intervals.map(x => (x - mean) ** 2)
    const variance = squareDiffs.reduce((a, b) => a + b, 0) / (intervals.length - 1)

    return Math.sqrt(variance)
}


/**
 * Get effective cycle length for predictions.
 *
 * Precedence:
 * 1. User-provided value (if within prediction limits)
 * 2. User-provided value outside limits → return null (suppress predictions)
 * 3. Calculate from intervals (if 2+ intervals and within limits)
 * 4. No data → return null
 */
export const getEffectiveCycleLength = (settings: CycleSettings, periods: Period[]): { length: number; source: 'provided' | 'calculated' } | null => {
    const { min, max } = MODEL_LIMITS.prediction.cycleLength

    // 1. user-provided takes precedence
    if (settings.providedCycleLength !== undefined) {
        if (settings.providedCycleLength >= min && settings.providedCycleLength <= max) {
            return { length: settings.providedCycleLength, source: 'provided' }
        }

        // Out of range — suppress predictions, don't fall back
        return null
    }

    // 2. calculate from intervals
    const intervals = calculateCycleIntervals(periods)
    if (intervals.length >= 2) {
        const average = Math.round(intervals.reduce((a, b) => a + b, 0)) / intervals.length
        if (average >= min && average <= max) {
            return { length: average, source: 'calculated' }
        }

        // calculated avg outside limits
        return null
    }

    // 3. Insufficent data
    return null

}


/**
 * Get effective period duration for phase estimation.
 *
 * Precedence:
 * 1. Most recent recorded duration (from period with both dates)
 * 2. User-provided estimate
 * 3. Default of 5 days
 */
export const getEffectivePeriodDuration = (periods: PeriodRecord[], settings: CycleSettings): { duration: number, source: 'recorded' | 'provided' | 'default' } => {
    // 1. Mode recent recorded actual duration
    const completedPeriods = periods.filter(p => p.endDate !== undefined).sort((a, b) => b.startDate.localeCompare(a.startDate))

    if (completedPeriods.length > 0) {
        const mostRecent = completedPeriods[0]
        // duration is inclusive: march 1 to march 5 = 5 days
        const duration = daysBetween(mostRecent.startDate, mostRecent.endDate!) + 1
        return { duration, source: 'recorded' }
    }

    // 2. User-provided estimate
    if (settings.providedPeriodDuration !== undefined) {
        return { duration: settings.providedPeriodDuration, source: 'provided' }
    }

    // 3. Default
    return { duration: 5, source: 'default' }
}


/**
 * Estimate the current cycle phase.
 *
 * Returns success: false when:
 * - Invalid inputs (non-positive integers)
 * - Cycle length outside phase estimation range (21-45)
 * - Period duration outside range (1-10)
 * - Cycle day exceeds cycle length (overdue)
 */
export const estimateCyclePhase = (cycleDay: number, cycleLength: number, periodDuration: number): PhaseEstimateResult => {
    // validate inputs are finite positive integers
    if (!Number.isFinite(cycleDay) || !Number.isInteger(cycleDay) || cycleDay < 1) {
        return { success: false, reason: 'Invalid cycle day' }
    }

    if (!Number.isFinite(cycleLength) || !Number.isInteger(cycleLength) || cycleLength < 1) {
        return { success: false, reason: 'Invalid cycle length' }
    }

    if (!Number.isFinite(periodDuration) || !Number.isInteger(periodDuration) || periodDuration < 1) {
        return { success: false, reason: 'Invalid period duration' }
    }


    // check phase estimation limits
    const { cycleLength: cycleLimits, periodDuration: periodLimits } = MODEL_LIMITS.phaseEstimation

    if (cycleLength < cycleLimits.min || cycleLength > cycleLimits.max) {
        return {
            success: false,
            reason: `Cycle length outside supported range (${cycleLimits.min}-${cycleLimits.max} days).`
        }
    }

    if (periodDuration > periodLimits.max) {
        return {
            success: false,
            reason: `Period duration outside supported range (1-${periodLimits.max} days).`
        }
    }

    // overdue - cannot estimate phase
    if (cycleDay > cycleLength) {
        return { success: false, reason: 'Cycle day exceeds expected cycle length.' }
    }

    // calculate phase boundaries
    // Luteal phase is relatively consistent at ~14 days
    const lutealLength = 14
    const lutealStart = Math.max(cycleLength - lutealLength + 1, periodDuration + 4)

    // Ovulatory window: 2-3 days before luteal
    const ovulatoryLength = 3
    const ovulatoryStart = Math.max(lutealStart - ovulatoryLength, periodDuration + 2)
    const ovulatoryEnd = lutealStart - 1

    // Follicular: after menstrual, before ovulatory
    const follucularStart = periodDuration + 1
    const follicularEnd = ovulatoryStart - 1

    // Determine phase from cycele day
    if (cycleDay <= periodDuration) {
        return {
            success: true,
            phase: 'menstrual',
            dayRange: { start: 1, end: periodDuration }
        }
    }

    // Follicular (may be compressed in short cycles)
    if (follicularEnd >= follucularStart && cycleDay <= follicularEnd) {
        return {
            success: true,
            phase: 'follicular',
            dayRange: { start: follucularStart, end: follicularEnd }
        }
    }

    // Ovulatory
    if (cycleDay <= ovulatoryEnd) {
        return {
            success: true,
            phase: 'ovulatory',
            dayRange: { start: ovulatoryStart, end: ovulatoryEnd }
        }
    }

    // Luteal
    return {
        success: true,
        phase: 'luteal',
        dayRange: { start: lutealStart, end: cycleLength }
    }
}


/**
 * Predict the next period start date.
 *
 * Returns null if prediction is not possible.
 * Returns the actual prediction even if overdue (negative daysUntil).
 */
export const predictNextPeriod = (periods: Period[], settings: CycleSettings, today: string): PeriodPrediction | null => {
    const lastStart = getLastPeriodStart(periods)
    if (!lastStart) return null

    const effectiveLength = getEffectiveCycleLength(settings, periods)
    if (!effectiveLength) return null

    // predicted date = last start + cycle length
    const predictedDate = addDays(lastStart, effectiveLength.length)
    const daysUntil = daysBetween(today, predictedDate)

    return {
        date: predictedDate,
        daysUntil,
        isOverdue: daysUntil < 0,
        cycleLengthSource: effectiveLength.source
    }
}