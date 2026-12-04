import { CheckIn, CheckInRecord } from "@/domain/checkin/types"
import { db } from "../db"
import { getLocalToday } from "@/utils/dates"
import { validateCheckIn } from "@/domain/checkin/validation"

export const checkInsRepository = {
    getByDate: async (date: string): Promise<CheckInRecord | undefined> => {
        return db.checkIns.where("date").equals(date).first()
    },

    getRange: async (
        startDate: string,
        endDate: string,
    ): Promise<CheckInRecord[]> => {
        return db.checkIns
            .where("date")
            .between(startDate, endDate, true, true)
            .reverse()
            .toArray()
    },

    getRecent: async (limit: number): Promise<CheckInRecord[]> => {
        return db.checkIns.orderBy("date").reverse().limit(limit).toArray()
    },

    /**
     * Create or update check-in for a date (upsert).
     * Validates before writing.
     * Returns the record ID.
     */
    save: async (checkIn: CheckIn): Promise<number> => {
        const today = getLocalToday()
        const validation = validateCheckIn(checkIn, today)

        if (!validation.valid) {
            throw new Error(validation.error)
        }

        return db.transaction("rw", db.checkIns, async () => {
            const existing = await db.checkIns
                .where("date")
                .equals(checkIn.date)
                .first()
            const now = new Date().toISOString()

            if (existing) {
                // Full replacement - preserves id and createdAt
                const updated: CheckInRecord = {
                    id: existing.id,
                    createdAt: existing.createdAt,
                    updatedAt: now,
                    date: checkIn.date,
                    symptoms: checkIn.symptoms,
                    energy: checkIn.energy,
                    flow: checkIn.flow,
                    notes: checkIn.notes,
                }

                await db.checkIns.put(updated)
                return existing.id
            } else {
                // Create new record
                return db.checkIns.add({
                    date: checkIn.date,
                    symptoms: checkIn.symptoms,
                    energy: checkIn.energy,
                    flow: checkIn.flow,
                    notes: checkIn.notes,
                    createdAt: now,
                    updatedAt: now,
                } as CheckInRecord)
            }
        })
    },

    delete: async (id: number): Promise<void> => {
        await db.checkIns.delete(id)
    },
}
