import { describe, expect, it } from "vitest";
import { CycleSettings, Period, PeriodRecord } from "../types";
import {
    getLastPeriodStart,
    calculateCycleDay,
    calculateCycleIntervals,
    calculateIntervalVariability,
    getEffectiveCycleLength,
    getEffectivePeriodDuration,
    estimateCyclePhase,
    predictNextPeriod,
} from '../calculations'

const period = (start: string, end?: string): Period => ({
    startDate: start,
    endDate: end
})

const record = (id: number, start: string, end?: string): PeriodRecord => ({
    id,
    startDate: start,
    endDate: end,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
})


describe('getLastPeriodStart', () => {
    it('returns null for empty array', () => {
        expect(getLastPeriodStart([])).toBeNull()
    })

    it('returns the only period start date', () => {
        expect(getLastPeriodStart([period('2024-03-01')])).toBe('2024-03-01')
    })

    it('returns the most recent start date', () => {
        const periods = [
            period('2024-01-01'),
            period('2024-03-01'),
            period('2024-02-01'),
        ]
        expect(getLastPeriodStart(periods)).toBe('2024-03-01')
    })
})


describe('calculateCycleDay', () => {
    it('returns null for empty periods', () => {
        expect(calculateCycleDay([], '2024-03-15')).toBeNull()
    })

    it('returns 1 on the start date', () => {
        const periods = [period('2024-03-01')]
        expect(calculateCycleDay(periods, '2024-03-01')).toBe(1)
    })

    it('returns correct day mid-cycle', () => {
        const periods = [period('2024-03-01')]
        expect(calculateCycleDay(periods, '2024-03-15')).toBe(15)
    })

    it('handles multiple periods (uses most recent)', () => {
        const periods = [period('2024-02-01'), period('2024-03-01')]
        expect(calculateCycleDay(periods, '2024-03-10')).toBe(10)
    })
})

describe('calculateCycleIntervals', () => {
    it('returns empty array for 0 periods', () => {
        expect(calculateCycleIntervals([])).toEqual([])
    })

    it('returns empty array for 1 period', () => {
        expect(calculateCycleIntervals([period('2024-03-01')])).toEqual([])
    })

    it('calculates interval between 2 periods', () => {
        const periods = [period('2024-03-01'), period('2024-03-29')]
        expect(calculateCycleIntervals(periods)).toEqual([28])
    })

    it('calculates multiple intervals', () => {
        const periods = [
            period('2024-01-01'),
            period('2024-01-29'), // 28 days
            period('2024-02-28'), // 30 days
        ]
        expect(calculateCycleIntervals(periods)).toEqual([28, 30])
    })

    it('sorts periods chronologically regardless of input order', () => {
        const periods = [
            period('2024-02-28'),
            period('2024-01-01'),
            period('2024-01-29'),
        ]
        expect(calculateCycleIntervals(periods)).toEqual([28, 30])
    })

    it('removes duplicate start dates', () => {
        const periods = [
            period('2024-01-01'),
            period('2024-01-01'), // duplicate
            period('2024-01-29'),
        ]
        expect(calculateCycleIntervals(periods)).toEqual([28])
    })
})

describe('calculateIntervalVariability', () => {
    it('returns undefined for 0 intervals', () => {
        expect(calculateIntervalVariability([])).toBeUndefined()
    })

    it('returns undefined for 1 interval', () => {
        expect(calculateIntervalVariability([28])).toBeUndefined()
    })

    it('returns 0 for identical intervals', () => {
        expect(calculateIntervalVariability([28, 28, 28])).toBe(0)
    })

    it('calculates sample standard deviation correctly', () => {
        // [28, 30] -> mean = 29, diffs = [-1, 1], squared = [1, 1]
        // variance = 2 / (2-1) = 2, SD = sqrt(2) ≈ 1.414
        const result = calculateIntervalVariability([28, 30])
        expect(result).toBeCloseTo(Math.sqrt(2), 5)
    })

    it('handles larger variance', () => {
        // [25, 28, 35] -> mean = 29.33, diffs ≈ [-4.33, -1.33, 5.67]
        // This tests that high variability is captured
        const result = calculateIntervalVariability([25, 28, 35])
        expect(result).toBeGreaterThan(4)
    })
})

describe('getEffectiveCycleLength', () => {
    const defaultSettings: CycleSettings = {
        userReportedIrregular: false,
    }

    it('returns null with no data and no provided value', () => {
        expect(getEffectiveCycleLength(defaultSettings, [])).toBeNull()
    })

    it('returns provided value when within limits', () => {
        const settings: CycleSettings = {
            providedCycleLength: 28,
            userReportedIrregular: false,
        }
        expect(getEffectiveCycleLength(settings, [])).toEqual({
            length: 28,
            source: 'provided',
        })
    })

    it('returns null when provided value is below prediction limit', () => {
        const settings: CycleSettings = {
            providedCycleLength: 10, // Below 14-day minimum
            userReportedIrregular: false,
        }
        expect(getEffectiveCycleLength(settings, [])).toBeNull()
    })

    it('returns null when provided value is above prediction limit', () => {
        const settings: CycleSettings = {
            providedCycleLength: 70, // Above 60-day maximum
            userReportedIrregular: false,
        }
        expect(getEffectiveCycleLength(settings, [])).toBeNull()
    })

    it('calculates from intervals when no provided value', () => {
        const periods = [
            period('2024-01-01'),
            period('2024-01-29'), // 28 days
            period('2024-02-26'), // 28 days
        ]
        expect(getEffectiveCycleLength(defaultSettings, periods)).toEqual({
            length: 28,
            source: 'calculated',
        })
    })

    it('does not fall back to calculated when provided is out of range', () => {
        const settings: CycleSettings = {
            providedCycleLength: 10, // Out of range
            userReportedIrregular: false,
        }
        const periods = [
            period('2024-01-01'),
            period('2024-01-29'),
            period('2024-02-26'),
        ]
        // Should NOT fall back to calculated average
        expect(getEffectiveCycleLength(settings, periods)).toBeNull()
    })

    it('returns null when calculated average is out of range', () => {
        const periods = [
            period('2024-01-01'),
            period('2024-01-08'), // 7 days - too short
            period('2024-01-15'), // 7 days - too short
        ]
        expect(getEffectiveCycleLength(defaultSettings, periods)).toBeNull()
    })
})

describe('getEffectivePeriodDuration', () => {
    const defaultSettings: CycleSettings = {
        userReportedIrregular: false,
    }

    it('returns default when no data', () => {
        expect(getEffectivePeriodDuration([], defaultSettings)).toEqual({
            duration: 5,
            source: 'default',
        })
    })

    it('returns provided value when no recorded periods', () => {
        const settings: CycleSettings = {
            providedPeriodDuration: 6,
            userReportedIrregular: false,
        }
        expect(getEffectivePeriodDuration([], settings)).toEqual({
            duration: 6,
            source: 'provided',
        })
    })

    it('prefers recorded duration over provided', () => {
        const settings: CycleSettings = {
            providedPeriodDuration: 6,
            userReportedIrregular: false,
        }
        const periods = [record(1, '2024-03-01', '2024-03-04')] // 4 days
        expect(getEffectivePeriodDuration(periods, settings)).toEqual({
            duration: 4,
            source: 'recorded',
        })
    })

    it('uses most recent completed period', () => {
        const periods = [
            record(1, '2024-01-01', '2024-01-05'), // 5 days
            record(2, '2024-02-01', '2024-02-04'), // 4 days (most recent)
        ]
        expect(getEffectivePeriodDuration(periods, defaultSettings)).toEqual({
            duration: 4,
            source: 'recorded',
        })
    })

    it('skips periods without end date', () => {
        const settings: CycleSettings = {
            providedPeriodDuration: 6,
            userReportedIrregular: false,
        }
        const periods = [
            record(1, '2024-01-01', '2024-01-05'), // 5 days
            record(2, '2024-02-01'), // No end date
        ]
        expect(getEffectivePeriodDuration(periods, settings)).toEqual({
            duration: 5,
            source: 'recorded',
        })
    })
})


describe('estimateCyclePhase', () => {
    // Using 28-day cycle, 5-day period as standard test case

    it('returns menstrual phase for days 1-5', () => {
        const result = estimateCyclePhase(3, 28, 5)
        expect(result).toEqual({
            success: true,
            phase: 'menstrual',
            dayRange: { start: 1, end: 5 },
        })
    })

    it('returns follicular phase after menstrual', () => {
        const result = estimateCyclePhase(8, 28, 5)
        expect(result.success).toBe(true)
        if (result.success) {
            expect(result.phase).toBe('follicular')
        }
    })

    it('returns ovulatory phase mid-cycle', () => {
        const result = estimateCyclePhase(13, 28, 5)
        expect(result.success).toBe(true)
        if (result.success) {
            expect(result.phase).toBe('ovulatory')
        }
    })

    it('returns luteal phase at end of cycle', () => {
        const result = estimateCyclePhase(20, 28, 5)
        expect(result.success).toBe(true)
        if (result.success) {
            expect(result.phase).toBe('luteal')
        }
    })

    it('fails for cycle day exceeding cycle length', () => {
        const result = estimateCyclePhase(30, 28, 5)
        expect(result).toEqual({
            success: false,
            reason: 'Cycle day exceeds expected cycle length.',
        })
    })

    it('fails for cycle length below phase estimation minimum', () => {
        const result = estimateCyclePhase(5, 18, 5) // 18 < 21
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.reason).toContain('outside supported range')
        }
    })

    it('fails for cycle length above phase estimation maximum', () => {
        const result = estimateCyclePhase(5, 50, 5) // 50 > 45
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.reason).toContain('outside supported range')
        }
    })

    it('fails for period duration above maximum', () => {
        const result = estimateCyclePhase(5, 28, 15) // 15 > 10
        expect(result.success).toBe(false)
        if (!result.success) {
            expect(result.reason).toContain('outside supported range')
        }
    })

    it('fails for invalid cycle day', () => {
        expect(estimateCyclePhase(0, 28, 5).success).toBe(false)
        expect(estimateCyclePhase(-1, 28, 5).success).toBe(false)
        expect(estimateCyclePhase(1.5, 28, 5).success).toBe(false)
    })

    it('handles short cycles (21 days)', () => {
        const result = estimateCyclePhase(1, 21, 5)
        expect(result.success).toBe(true)
        if (result.success) {
            expect(result.phase).toBe('menstrual')
        }
    })

    it('handles long cycles (45 days)', () => {
        const result = estimateCyclePhase(40, 45, 5)
        expect(result.success).toBe(true)
        if (result.success) {
            expect(result.phase).toBe('luteal')
        }
    })
})

describe('predictNextPeriod', () => {
    const defaultSettings: CycleSettings = {
        providedCycleLength: 28,
        userReportedIrregular: false,
    }

    it('returns null with no periods', () => {
        expect(predictNextPeriod([], defaultSettings, '2024-03-15')).toBeNull()
    })

    it('returns null with no effective cycle length', () => {
        const settings: CycleSettings = { userReportedIrregular: false }
        const periods = [period('2024-03-01')]
        expect(predictNextPeriod(periods, settings, '2024-03-15')).toBeNull()
    })

    it('predicts next period from provided cycle length', () => {
        const periods = [period('2024-03-01')]
        const result = predictNextPeriod(periods, defaultSettings, '2024-03-15')

        expect(result).toEqual({
            date: '2024-03-29', // 2024-03-01 + 28 days
            daysUntil: 14, // 2024-03-15 to 2024-03-29
            isOverdue: false,
            cycleLengthSource: 'provided',
        })
    })

    it('handles overdue period', () => {
        const periods = [period('2024-03-01')]
        const result = predictNextPeriod(periods, defaultSettings, '2024-04-05')

        expect(result).toEqual({
            date: '2024-03-29',
            daysUntil: -7, // 7 days overdue
            isOverdue: true,
            cycleLengthSource: 'provided',
        })
    })

    it('uses calculated cycle length when no provided value', () => {
        const settings: CycleSettings = { userReportedIrregular: false }
        const periods = [
            period('2024-01-01'),
            period('2024-01-31'), // 30 days
            period('2024-03-02'), // 30 days
        ]
        const result = predictNextPeriod(periods, settings, '2024-03-15')

        expect(result?.cycleLengthSource).toBe('calculated')
        expect(result?.date).toBe('2024-04-01') // 2024-03-02 + 30 days
    })
})