import { Period, PeriodRecord } from "@/domain/cycle/types";
import { db } from "@/data/db";
import { getLocalToday } from "@/utils/dates";
import { checkPeriodOverlap, validatePeriodDates } from "@/domain/cycle/validation";

export const periodsRepository = {

    getAll: async (): Promise<PeriodRecord[]> => {
        return db.periods.orderBy('startDate').reverse().toArray()
    },

    getById: async (id: number): Promise<PeriodRecord | undefined> => {
        return db.periods.get(id)
    },

    getMostRecent: async (): Promise<PeriodRecord | undefined> => {
        return db.periods.orderBy('startDate').reverse().first()
    },

    /**
     * Create a new period.
     *
     * Validates dates and checks for overlaps before saving.
     * Throws an error if validation fails.
     *
     * @returns The new record's ID
    */
    create: async (period: Period): Promise<number> => {
        const today = getLocalToday()

        // validate dates
        const dateValidation = validatePeriodDates(period, today)
        if (!dateValidation.valid) {
            throw new Error(dateValidation.error)
        }

        // check for overlaps
        const existingPeriods = await db.periods.toArray()
        const overlapValidation = checkPeriodOverlap(period, existingPeriods)
        if (!overlapValidation.valid) {
            throw new Error(overlapValidation.error)
        }

        // create the record with timestamps
        const now = new Date().toISOString()
        const id = await db.periods.add({
            ...period,
            createdAt: now,
            updatedAt: now
        } as PeriodRecord)

        return id

    },

    /**
     * Update an existing period.
     *
     * Validates dates and checks for overlaps (excluding self).
     * Throws an error if validation fails or record doesn't exist.
    */
    update: async (id: number, changes: Partial<Period>): Promise<void> => {
        // get existing record
        const existing = await db.periods.get(id)
        if (!existing) {
            throw new Error('Period not found')
        }

        // merge changes with the existing data
        const updated: Period = {
            startDate: changes.startDate ?? existing.startDate,
            endDate: 'endDate' in changes ? changes.endDate : existing.endDate
        }

        const today = getLocalToday()

        // validate dates
        const dateValidation = validatePeriodDates(updated, today)
        if (!dateValidation.valid) {
            throw new Error(dateValidation.error)
        }

        // check for overlaps (exclude self)
        const existingPeriods = await db.periods.toArray()
        const overlapValidation = checkPeriodOverlap(updated, existingPeriods, id)
        if (!overlapValidation.valid) {
            throw new Error(overlapValidation.error)
        }

        // update the record
        await db.periods.update(id, {
            ...changes,
            updatedAt: new Date().toISOString()
        })
    },

    /**
     * Delete a period by ID.
     *
     * No validation needed — if it exists, it can be deleted.
    */
    delete: async (id: number): Promise<void> => {
        await db.periods.delete(id)
    }

}