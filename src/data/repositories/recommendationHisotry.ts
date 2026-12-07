import { RecommendationHistoryRecord } from "@/domain/recommendations/types"
import { db } from "../db"

export const recommendationHistoryRepository = {
    getByDate: async (date: string): Promise<RecommendationHistoryRecord[]> => {
        return db.recommendationHistory.where("date").equals(date).toArray()
    },

    getDismissedIds: async (date: string): Promise<string[]> => {
        const records = await db.recommendationHistory
            .where("date")
            .equals(date)
            .filter((r) => r.status === "dismissed")
            .toArray()
        return records.map((r) => r.recommendationId)
    },

    /**
     * Record recommendations as shown.
     *
     * Idempotent: skips existing records, never overwrites dismissed status.
     */
    recordShown: async (
        date: string,
        recommendationIds: string[],
    ): Promise<void> => {
        const now = new Date().toISOString()

        await db.transaction("rw", db.recommendationHistory, async () => {
            for (const recommendationId of recommendationIds) {
                const existing = await db.recommendationHistory
                    .where("[date+recommendationId]")
                    .equals([date, recommendationId])
                    .first()

                if (existing) continue

                await db.recommendationHistory.add({
                    date,
                    recommendationId,
                    status: "shown",
                    shownAt: now,
                })
            }
        })
    },

    /**
     * Record a recommendation as dismissed.
     *
     * Updates existing record or creates new one if not found.
     */
    recordDismissed: async (
        date: string,
        recommendationId: string,
    ): Promise<void> => {
        const now = new Date().toISOString()

        await db.transaction("rw", db.recommendationHistory, async () => {
            const existing = await db.recommendationHistory
                .where("[date+recommendationId]")
                .equals([date, recommendationId])
                .first()

            if (existing) {
                await db.recommendationHistory.update(existing.id!, {
                    status: "dismissed",
                    dismissedAt: now,
                })
            } else {
                await db.recommendationHistory.add({
                    date,
                    recommendationId,
                    status: "dismissed",
                    shownAt: now,
                    dismissedAt: now,
                })
            }
        })
    },
}
