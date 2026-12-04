import { isValidDateString } from "@/utils/dates"
import { CheckIn } from "./types"
import { isValidSymptomId } from "../symptoms/catalog"

export interface CheckInValidationResult {
    valid: boolean
    error?: string
}

const MAX_NOTES_LENGTH = 500

export const validateCheckIn = (checkIn: CheckIn, today: string): CheckInValidationResult => {
    // Validate date format
    if (!isValidDateString(checkIn.date)) {
        return { valid: false, error: "Invalid date format." }
    }

    // Cannot log future check-ins
    if (checkIn.date > today) {
        return { valid: false, error: 'Cannot log check-in for a future date.' }
    }

    // Validate symptoms if provided
    if (checkIn.symptoms !== undefined) {
        const seenIds = new Set<string>()

        for (const entry of checkIn.symptoms) {
            // Check symptom ID exists in catalog
            if (!isValidSymptomId(entry.symptomId)) {
                return { valid: false, error: `Unknown symptom: ${entry.symptomId}` }
            }

            // Check for duplicates
            if (seenIds.has(entry.symptomId)) {
                return { valid: false, error: `Duplicate symptom: ${entry.symptomId}` }
            }
            seenIds.add(entry.symptomId)

            // Validate severity
            if (!Number.isInteger(entry.severity) || entry.severity < 1 || entry.severity > 5) {
                return { valid: false, error: "Severity must be an integer from 1 to 5." }
            }
        }
    }

    // Validate energy if provided
    if (checkIn.energy !== undefined) {
        if (!Number.isInteger(checkIn.energy) || checkIn.energy < 1 || checkIn.energy > 5) {
            return { valid: false, error: 'Energy level must be an integer from 1 to 5.' }
        }
    }

    // Validate flow if provided
    if (checkIn.flow !== undefined) {
        if (!['light', 'medium', 'heavy'].includes(checkIn.flow)) {
            return { valid: false, error: 'Flow must be light, medium, or heavy.' }
        }
    }

    // Validate notes length
    if (checkIn.notes !== undefined && checkIn.notes.length > MAX_NOTES_LENGTH) {
        return { valid: false, error: `Notes cannot exceed ${MAX_NOTES_LENGTH} characters.` }
    }

    return { valid: true }
}