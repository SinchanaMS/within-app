/**
 * Date utilities for calendar date handling.
 *
 * IMPORTANT: We store dates as YYYY-MM-DD strings representing the user's
 * local calendar date, NOT as Date objects or timestamps. This avoids
 * timezone conversion bugs.
 *
 * Example: If a user logs their period on "March 15", it stays "2024-03-15"
 * regardless of timezone. We never convert to UTC for storage.
 */



/**
 * Returns today's date as YYYY-MM-DD in the user's local timezone.
 *
 * Uses local date components (getFullYear, getMonth, getDate) rather than
 * toISOString() which converts to UTC and can shift the date.
 */
export const getLocalToday = () => {
    return formatLocalDate(new Date())
}


/* Formats a Date object to return YYYY-MM-DD using local timezone. */
export const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}


/**
 * Validates that a string is a valid YYYY-MM-DD calendar date.
 *
 * Checks both format AND that the date is real:
 * - "2024-02-29" → true (leap year)
 * - "2023-02-29" → false (not a leap year)
 * - "2024-13-01" → false (no month 13)
 */
export const isValidDateString = (str: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) {
        return false
    }

    const [year, month, day] = str.split('-').map(Number)

    // Create a date and check if the components match
    // If we pass Feb 30, JS creates Mar 2 — the components won't match
    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    )
}

/**
 * Calculates the number of days from `earlier` to `later`.
 * Returns positive when later > earlier.
 *
 * @example
 * daysBetween('2024-03-01', '2024-03-15') // → 14
 * daysBetween('2024-03-15', '2024-03-01') // → -14
 * daysBetween('2024-03-15', '2024-03-15') // → 0
 */
export const daysBetween = (earlier: string, later: string) => {
    const [y1, m1, d1] = earlier.split('-').map(Number);
    const [y2, m2, d2] = later.split('-').map(Number);

    const date1 = new Date(y1, m1 - 1, d1);
    const date2 = new Date(y2, m2 - 1, d2);

    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((date2.getTime() - date1.getTime()) / msPerDay);
}


/**
 * Adds (or subtracts) days from a date string.
 *
 * @example
 * addDays('2024-03-01', 14)  // → '2024-03-15'
 * addDays('2024-03-15', -14) // → '2024-03-01'
 * addDays('2024-01-31', 1)   // → '2024-02-01'
 */
export const addDays = (dateStr: string, days: number) => {
    const [year, month, day] = dateStr.split('-').map(Number);

    const result = new Date(year, month - 1, day + days)

    return [
        result.getFullYear(),
        String(result.getMonth() + 1).padStart(2, '0'),
        String(result.getDate()).padStart(2, '0')
    ].join('-')
}

/**
 * Formats a YYYY-MM-DD string for display: "Dec 4, 2026"
 */
export const formatDisplayDate = (dateStr: string): string => {
    const date = new Date(dateStr + 'T00:00:00')
    return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    })
}