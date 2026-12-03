import { describe, it, expect } from 'vitest'
import {
    validatePeriodDates,
    checkPeriodOverlap,
    validateCycleSettings,
} from '../validation'
import type { Period, PeriodRecord } from '../types'


// Helper to create a PeriodRecord
const periodRecord = (
    id: number,
    startDate: string,
    endDate?: string
): PeriodRecord => {
    return {
        id,
        startDate,
        endDate,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
    }
}

describe('validatePeriodDate', () => {
    const today = '2024-03-15'

    it('accepts valid period with both dates', () => {
        const period: Period = { startDate: '2024-03-01', endDate: '2024-03-05' }
        expect(validatePeriodDates(period, today)).toEqual({ valid: true })
    })

    it('accepts valid period without end date', () => {
        const period: Period = { startDate: '2024-03-01' }
        expect(validatePeriodDates(period, today)).toEqual({ valid: true })
    })

    it('rejects invalid start date format', () => {
        const period: Period = { startDate: 'not-a-date' }
        const result = validatePeriodDates(period, today)
        expect(result.valid).toBe(false)
        expect(result.error).toContain('Invalid start date')
    })

    it('rejects future start date', () => {
        const period: Period = { startDate: '2024-03-20' }
        const result = validatePeriodDates(period, today)
        expect(result.valid).toBe(false)
        expect(result.error).toContain('future')
    })

    it('rejects future end date', () => {
        const period: Period = { startDate: '2024-03-01', endDate: '2024-03-20' }
        const result = validatePeriodDates(period, today)
        expect(result.valid).toBe(false)
        expect(result.error).toContain('future')
    })

    it('rejects end date before start date', () => {
        const period: Period = { startDate: '2024-03-05', endDate: '2024-03-01' }
        const result = validatePeriodDates(period, today)
        expect(result.valid).toBe(false)
        expect(result.error).toContain('before the start')
    })

    it('accepts same start and end date', () => {
        const period: Period = { startDate: '2024-03-01', endDate: '2024-03-01' }
        expect(validatePeriodDates(period, today)).toEqual({ valid: true })
    })
})

describe('checkPeriodOverlap', () => {
    it('returns valid when no existing periods', () => {
        const newPeriod: Period = { startDate: '2024-03-01', endDate: '2024-03-05' }
        expect(checkPeriodOverlap(newPeriod, [])).toEqual({ valid: true })
    })

    it('detects overlapping periods', () => {
        const existing = [periodRecord(1, '2024-03-01', '2024-03-05')]
        const newPeriod: Period = { startDate: '2024-03-03', endDate: '2024-03-07' }
        const result = checkPeriodOverlap(newPeriod, existing)
        expect(result.valid).toBe(false)
        expect(result.error).toContain('Overlaps')
    })

    it('allows adjacent periods (no gap)', () => {
        const existing = [periodRecord(1, '2024-03-01', '2024-03-05')]
        const newPeriod: Period = { startDate: '2024-03-06', endDate: '2024-03-10' }
        expect(checkPeriodOverlap(newPeriod, existing)).toEqual({ valid: true })
    })

    it('excludes self when updating', () => {
        const existing = [periodRecord(1, '2024-03-01', '2024-03-05')]
        const updatedPeriod: Period = { startDate: '2024-03-01', endDate: '2024-03-06' }
        // Same ID, should not conflict with itself
        expect(checkPeriodOverlap(updatedPeriod, existing, 1)).toEqual({ valid: true })
    })

    it('rejects when existing period has undefined end date', () => {
        const existing = [periodRecord(1, '2024-03-01', undefined)]
        const newPeriod: Period = { startDate: '2024-03-10', endDate: '2024-03-15' }
        const result = checkPeriodOverlap(newPeriod, existing)
        expect(result.valid).toBe(false)
        expect(result.error).toContain('no end date')
    })

    it('rejects new period with undefined end when it could extend into existing', () => {
        const existing = [periodRecord(1, '2024-03-10', '2024-03-15')]
        const newPeriod: Period = { startDate: '2024-03-01' } // No end date
        const result = checkPeriodOverlap(newPeriod, existing)
        expect(result.valid).toBe(false)
        expect(result.error).toContain('could overlap')
    })

    it('allows new period with undefined end when no existing periods start after', () => {
        const existing = [periodRecord(1, '2024-02-01', '2024-02-05')]
        const newPeriod: Period = { startDate: '2024-03-01' } // No end date
        expect(checkPeriodOverlap(newPeriod, existing)).toEqual({ valid: true })
    })
})

describe('validateCycleSettings', () => {
    it('accepts valid settings', () => {
        const result = validateCycleSettings({
            providedCycleLength: 28,
            providedPeriodDuration: 5,
            userReportedIrregular: false,
        })
        expect(result.valid).toBe(true)
        expect(Object.keys(result.errors)).toHaveLength(0)
    })

    it('accepts undefined values', () => {
        const result = validateCycleSettings({
            providedCycleLength: undefined,
            providedPeriodDuration: undefined,
        })
        expect(result.valid).toBe(true)
    })

    it('rejects non-integer cycle length', () => {
        const result = validateCycleSettings({ providedCycleLength: 28.5 })
        expect(result.valid).toBe(false)
        expect(result.errors.providedCycleLength).toBeDefined()
    })

    it('rejects zero cycle length', () => {
        const result = validateCycleSettings({ providedCycleLength: 0 })
        expect(result.valid).toBe(false)
    })

    it('rejects negative cycle length', () => {
        const result = validateCycleSettings({ providedCycleLength: -5 })
        expect(result.valid).toBe(false)
    })

    it('rejects cycle length over recording limit', () => {
        const result = validateCycleSettings({ providedCycleLength: 400 })
        expect(result.valid).toBe(false)
        expect(result.errors.providedCycleLength).toContain('365')
    })

    it('warns for cycle length outside prediction limits', () => {
        const result = validateCycleSettings({ providedCycleLength: 70 })
        expect(result.valid).toBe(true) // Still valid
        expect(result.warnings.providedCycleLength).toContain('Predictions')
    })

    it('warns for cycle length outside phase estimation limits', () => {
        const result = validateCycleSettings({ providedCycleLength: 50 })
        expect(result.valid).toBe(true)
        expect(result.warnings.providedCycleLength).toContain('Phase')
    })

    it('rejects invalid userReportedIrregular', () => {
        const result = validateCycleSettings({
            userReportedIrregular: 'yes' as unknown as boolean
        })
        expect(result.valid).toBe(false)
        expect(result.errors.userReportedIrregular).toBeDefined()
    })
})