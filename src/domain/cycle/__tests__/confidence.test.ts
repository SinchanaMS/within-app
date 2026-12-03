import { describe, it, expect } from 'vitest'
import { evaluateCycleConfidence } from '../confidence'
import type { Period, CycleSettings } from '../types'

// Helper to create periods with consistent intervals
const createPeriodsWithInterval = (
    count: number,
    intervalDays: number,
    startDate = '2024-01-01'
): Period[] => {
    const periods: Period[] = []
    const current = new Date(startDate)

    for (let i = 0; i < count; i++) {
        periods.push({
            startDate: current.toISOString().split('T')[0],
        })
        current.setDate(current.getDate() + intervalDays)
    }

    return periods
}

describe('evaluateCycleConfidence', () => {
    describe('when cycle length is unavailable', () => {
        it('returns canPredict: false with no periods and no provided length', () => {
            const settings: CycleSettings = { userReportedIrregular: false }
            const result = evaluateCycleConfidence([], settings)

            expect(result.canPredict).toBe(false)
            expect(result.predictionLabel).toBeNull()
            expect(result.displayEmphasis).toBe('hidden')
        })

        it('returns canPredict: false with 1 period and no provided length', () => {
            const settings: CycleSettings = { userReportedIrregular: false }
            const periods = [{ startDate: '2024-03-01' }]
            const result = evaluateCycleConfidence(periods, settings)

            expect(result.canPredict).toBe(false)
        })

        it('returns canPredict: false when provided length is out of range', () => {
            const settings: CycleSettings = {
                providedCycleLength: 10, // Below 14-day minimum
                userReportedIrregular: false,
            }
            const result = evaluateCycleConfidence([], settings)

            expect(result.canPredict).toBe(false)
        })
    })

    describe('with provided cycle length', () => {
        it('returns "Rough estimate" with no completed intervals', () => {
            const settings: CycleSettings = {
                providedCycleLength: 28,
                userReportedIrregular: false,
            }
            const periods = [{ startDate: '2024-03-01' }]
            const result = evaluateCycleConfidence(periods, settings)

            expect(result.canPredict).toBe(true)
            expect(result.predictionLabel).toBe('Rough estimate')
            expect(result.displayEmphasis).toBe('subtle')
            expect(result.uncertaintyReason).toContain('provided cycle length')
        })

        it('returns "Estimated" with some completed intervals', () => {
            const settings: CycleSettings = {
                providedCycleLength: 28,
                userReportedIrregular: false,
            }
            // 2 periods = 1 interval
            const periods = createPeriodsWithInterval(2, 28)
            const result = evaluateCycleConfidence(periods, settings)

            expect(result.canPredict).toBe(true)
            expect(result.predictionLabel).toBe('Estimated')
            expect(result.displayEmphasis).toBe('normal')
        })

        it('never returns "Predicted" even with consistent history', () => {
            const settings: CycleSettings = {
                providedCycleLength: 28,
                userReportedIrregular: false,
            }
            // 5 periods with consistent 28-day intervals
            const periods = createPeriodsWithInterval(5, 28)
            const result = evaluateCycleConfidence(periods, settings)

            // Still "Estimated" because using provided value, not calculated
            expect(result.predictionLabel).toBe('Estimated')
        })
    })

    describe('with calculated cycle length', () => {
        const defaultSettings: CycleSettings = { userReportedIrregular: false }

        it('returns "Estimated" with 2 intervals', () => {
            // 3 periods = 2 intervals (minimum for calculated length)
            const periods = createPeriodsWithInterval(3, 28)
            const result = evaluateCycleConfidence(periods, defaultSettings)

            expect(result.canPredict).toBe(true)
            expect(result.predictionLabel).toBe('Estimated')
        })

        it('returns "Estimated" with 3 intervals but high variability', () => {
            // 4 periods with varying intervals
            const periods = [
                { startDate: '2024-01-01' },
                { startDate: '2024-01-25' }, // 24 days
                { startDate: '2024-02-28' }, // 34 days
                { startDate: '2024-03-25' }, // 26 days
            ]
            const result = evaluateCycleConfidence(periods, defaultSettings)

            expect(result.predictionLabel).toBe('Estimated')
            expect(result.uncertaintyReason).toContain('varies')
        })

        it('returns "Estimated" when user reports irregular cycles', () => {
            const settings: CycleSettings = { userReportedIrregular: true }
            // 4 periods with consistent 28-day intervals
            const periods = createPeriodsWithInterval(4, 28)
            const result = evaluateCycleConfidence(periods, settings)

            expect(result.predictionLabel).toBe('Estimated')
            expect(result.uncertaintyReason).toContain('irregular')
        })

        it('returns "Predicted" with 3+ intervals, low variability, not irregular', () => {
            // 4 periods = 3 intervals, all 28 days (SD = 0)
            const periods = createPeriodsWithInterval(4, 28)
            const result = evaluateCycleConfidence(periods, defaultSettings)

            expect(result.canPredict).toBe(true)
            expect(result.predictionLabel).toBe('Predicted')
            expect(result.displayEmphasis).toBe('normal')
            expect(result.uncertaintyReason).toBeNull()
        })

        it('returns "Predicted" with variability at threshold (SD = 3)', () => {
            // Create periods with SD close to 3 days
            // Intervals: 25, 28, 31 → mean = 28, SD ≈ 3
            const periods = [
                { startDate: '2024-01-01' },
                { startDate: '2024-01-26' }, // 25 days
                { startDate: '2024-02-23' }, // 28 days
                { startDate: '2024-03-25' }, // 31 days
            ]
            const result = evaluateCycleConfidence(periods, defaultSettings)

            expect(result.predictionLabel).toBe('Predicted')
        })

        it('returns "Estimated" with variability just above threshold', () => {
            // Intervals: 24, 28, 32 → mean = 28, SD ≈ 4
            const periods = [
                { startDate: '2024-01-01' },
                { startDate: '2024-01-25' }, // 24 days
                { startDate: '2024-02-22' }, // 28 days
                { startDate: '2024-03-25' }, // 32 days
            ]
            const result = evaluateCycleConfidence(periods, defaultSettings)

            expect(result.predictionLabel).toBe('Estimated')
        })
    })

    describe('uncertainty reasons', () => {
        it('suggests logging more periods when fewer than 4', () => {
            const settings: CycleSettings = { userReportedIrregular: false }
            // 3 periods = 2 intervals
            const periods = createPeriodsWithInterval(3, 28)
            const result = evaluateCycleConfidence(periods, settings)

            expect(result.uncertaintyReason).toMatch(/Log \d+ more period/)
        })

        it('mentions irregular when user reported irregular', () => {
            const settings: CycleSettings = { userReportedIrregular: true }
            const periods = createPeriodsWithInterval(5, 28)
            const result = evaluateCycleConfidence(periods, settings)

            expect(result.uncertaintyReason).toContain('irregular')
        })

        it('mentions variability when cycles vary', () => {
            const settings: CycleSettings = { userReportedIrregular: false }
            const periods = [
                { startDate: '2024-01-01' },
                { startDate: '2024-01-22' }, // 21 days
                { startDate: '2024-02-26' }, // 35 days
                { startDate: '2024-03-23' }, // 26 days
                { startDate: '2024-04-20' }, // 28 days
            ]
            const result = evaluateCycleConfidence(periods, settings)

            expect(result.uncertaintyReason).toContain('varies')
        })

        it('returns null reason when fully confident', () => {
            const settings: CycleSettings = { userReportedIrregular: false }
            const periods = createPeriodsWithInterval(5, 28)
            const result = evaluateCycleConfidence(periods, settings)

            expect(result.predictionLabel).toBe('Predicted')
            expect(result.uncertaintyReason).toBeNull()
        })
    })
})