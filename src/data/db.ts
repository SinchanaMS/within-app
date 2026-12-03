import { CycleSettingsRecord, PeriodRecord } from "@/domain/cycle/types";
import Dexie, { type Table } from "dexie";

/**
 * Within database schema.
 *
 * Tables:
 * - periods: Menstrual period records, indexed by startDate
 * - cycleSettings: Singleton settings record (always id=1)
 */
class WithinDatabase extends Dexie {
    periods!: Table<PeriodRecord>
    cycleSettings!: Table<CycleSettingsRecord>

    constructor() {
        super('within')

        this.version(1).stores({
            // ++id = auto-incrementing primary key
            // startDate = indexed for date queries
            periods: '++id, startDate',

            // id = manual primary key (singleton, always id=1)
            cycleSettings: 'id'
        })
    }
}

export const db = new WithinDatabase()