import { CycleSettings, CycleSettingsRecord } from "@/domain/cycle/types";
import { db } from "../db";
import { validateCycleSettings } from "@/domain/cycle/validation";

/**
 * Singleton ID — cycle settings always uses id=1.
 * There's only one settings record per user.
*/
const SETTINGS_ID = 1;

const DEFAULT_SETTINGS: CycleSettings = {
    providedCycleLength: undefined,
    providedPeriodDuration: undefined,
    userReportedIrregular: false
}


/**
 * Cycle settings repository.
 *
 * Manages a singleton settings record (id=1).
 * Unlike periods, there's only ever one record.
*/
export const cycleSettingsRepository = {

    /**
     * Get current settings.
     * Returns defaults if no record exists yet.
     *
     * Why return defaults instead of undefined?
     * - Simplifies consuming code (no null checks)
     * - Settings always have a valid shape
    */
    get: async (): Promise<CycleSettings> => {
        const record = await db.cycleSettings.get(SETTINGS_ID)

        if (!record) {
            return DEFAULT_SETTINGS
        }

        // Return only domain fields (strip id and updatedAt)
        return {
            providedCycleLength: record.providedCycleLength,
            providedPeriodDuration: record.providedPeriodDuration,
            userReportedIrregular: record.userReportedIrregular
        }
    },

    /**
     * Save settings (creates or updates the singleton record).
     *
     * Partial update semantics:
     * - Omitted field: unchanged
     * - Explicitly passed undefined: clears the field
     * - Value: sets to that value
     *
     * Validates before saving. Throws on validation error.
    */
    save: async (settings: Partial<CycleSettings>): Promise<void> => {
        const validation = validateCycleSettings(settings);

        if (!validation.valid) {
            const errorMessages = Object.values(validation.errors).join(' ');
            throw new Error(errorMessages)
        }

        const now = new Date().toISOString()
        const existing = await db.cycleSettings.get(SETTINGS_ID)

        if (existing) {
            // update existing record
            // merge carefully to handle explicit undefined vs omitted
            const updates: Partial<CycleSettingsRecord> = { updatedAt: now }

            if ('providedCycleLength' in settings) {
                updates.providedCycleLength = settings.providedCycleLength
            }
            if ('providedPeriodDuration' in settings) {
                updates.providedPeriodDuration = settings.providedPeriodDuration
            }
            if ('userReportedIrregular' in settings) {
                updates.userReportedIrregular = settings.userReportedIrregular
            }

            await db.cycleSettings.update(SETTINGS_ID, updates)
        } else {
            // create new record
            await db.cycleSettings.add({
                id: SETTINGS_ID,
                ...DEFAULT_SETTINGS,
                ...settings,
                createdAt: now,
                updatedAt: now
            })
        }
    }
}