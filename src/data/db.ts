import { CheckInRecord } from "@/domain/checkin/types";
import { CycleSettingsRecord, PeriodRecord } from "@/domain/cycle/types";
import { RecommendationHistoryRecord } from "@/domain/recommendations/types";
import Dexie, { type Table } from "dexie";

/**
 * Within database schema.
 *
 * Tables:
 * - periods: Menstrual period records, indexed by startDate
 * - cycleSettings: Singleton settings record (always id=1)
 * - checkIns: Daily check-ins, unique date index
 * - recommendationHistory: Tracks shown/dismissed recommendations, unique per date+recommendationId
 */
class WithinDatabase extends Dexie {
    periods!: Table<PeriodRecord>
    cycleSettings!: Table<CycleSettingsRecord>
    checkIns!: Table<CheckInRecord>
    recommendationHistory!: Table<RecommendationHistoryRecord>

    constructor() {
        super('within')

        this.version(1).stores({
            // ++id = auto-incrementing primary key
            // startDate = indexed for date queries
            periods: '++id, startDate',

            // id = manual primary key (singleton, always id=1)
            cycleSettings: 'id'
        })

        this.version(2).stores({
            periods: '++id, startDate',
            cycleSettings: 'id',
            checkIns: '++id, &date',  // &date = unique index
        })

        this.version(3).stores({
            periods: '++id, startDate',
            cycleSettings: 'id',
            checkIns: '++id, &date',
            recommendationHistory: '++id, &[date+recommendationId], date'
        })
    }
}

export const db = new WithinDatabase()