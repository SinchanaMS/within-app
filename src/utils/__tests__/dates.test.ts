import { describe, it, expect } from 'vitest'
import {
    isValidDateString,
    daysBetween,
    addDays,
    formatLocalDate,
} from '../dates'

describe('isValidDateString', () => {
    it('accepts valid dates', () => {
        expect(isValidDateString('2024-03-15')).toBe(true)
        expect(isValidDateString('2024-01-01')).toBe(true)
        expect(isValidDateString('2024-12-31')).toBe(true)
    })

    it('rejects invalid format', () => {
        expect(isValidDateString('2024/03/15')).toBe(false)  // wrong separator
        expect(isValidDateString('03-15-2024')).toBe(false)  // wrong order
        expect(isValidDateString('2024-3-15')).toBe(false)   // missing leading zero
        expect(isValidDateString('not-a-date')).toBe(false)
        expect(isValidDateString('')).toBe(false)
    })

    it('rejects impossible dates', () => {
        expect(isValidDateString('2024-02-30')).toBe(false)  // Feb has ≤29 days
        expect(isValidDateString('2024-13-01')).toBe(false)  // no month 13
        expect(isValidDateString('2024-00-01')).toBe(false)  // no month 0
        expect(isValidDateString('2024-04-31')).toBe(false)  // April has 30 days
    })

    it('handles leap years correctly', () => {
        expect(isValidDateString('2024-02-29')).toBe(true)   // 2024 is a leap year
        expect(isValidDateString('2023-02-29')).toBe(false)  // 2023 is not
        expect(isValidDateString('2000-02-29')).toBe(true)   // 2000 is (divisible by 400)
        expect(isValidDateString('1900-02-29')).toBe(false)  // 1900 is not (divisible by 100)
    })
})

describe('daysBetween', () => {
    it('returns positive when later > earlier', () => {
        expect(daysBetween('2024-03-01', '2024-03-15')).toBe(14)
    })

    it('returns negative when later < earlier', () => {
        expect(daysBetween('2024-03-15', '2024-03-01')).toBe(-14)
    })

    it('returns zero for same date', () => {
        expect(daysBetween('2024-03-15', '2024-03-15')).toBe(0)
    })

    it('handles month boundaries', () => {
        expect(daysBetween('2024-01-31', '2024-02-01')).toBe(1)
        expect(daysBetween('2024-02-28', '2024-03-01')).toBe(2)  // leap year
    })

    it('handles year boundaries', () => {
        expect(daysBetween('2023-12-31', '2024-01-01')).toBe(1)
        expect(daysBetween('2024-01-01', '2023-12-31')).toBe(-1)
    })

    it('handles longer spans', () => {
        expect(daysBetween('2024-01-01', '2024-12-31')).toBe(365)  // leap year
        expect(daysBetween('2023-01-01', '2023-12-31')).toBe(364)  // normal year
    })
})

describe('addDays', () => {
    it('adds positive days', () => {
        expect(addDays('2024-03-01', 14)).toBe('2024-03-15')
        expect(addDays('2024-03-01', 1)).toBe('2024-03-02')
    })

    it('subtracts with negative days', () => {
        expect(addDays('2024-03-15', -14)).toBe('2024-03-01')
        expect(addDays('2024-03-15', -1)).toBe('2024-03-14')
    })

    it('returns same date for zero days', () => {
        expect(addDays('2024-03-15', 0)).toBe('2024-03-15')
    })

    it('handles month rollover', () => {
        expect(addDays('2024-01-31', 1)).toBe('2024-02-01')
        expect(addDays('2024-03-01', -1)).toBe('2024-02-29')  // leap year
    })

    it('handles year rollover', () => {
        expect(addDays('2024-12-31', 1)).toBe('2025-01-01')
        expect(addDays('2024-01-01', -1)).toBe('2023-12-31')
    })
})

describe('formatLocalDate', () => {
    it('formats date with leading zeros', () => {
        const date = new Date(2024, 0, 5)  // Jan 5, 2024 (month is 0-indexed)
        expect(formatLocalDate(date)).toBe('2024-01-05')
    })

    it('formats date without needing leading zeros', () => {
        const date = new Date(2024, 11, 25)  // Dec 25, 2024
        expect(formatLocalDate(date)).toBe('2024-12-25')
    })
})