import { cycleSettingsRepository } from "@/data/repositories/cycleSettings";
import { periodsRepository } from "@/data/repositories/periods";
import { calculateCycleDay, estimateCyclePhase, getEffectiveCycleLength, getEffectivePeriodDuration, predictNextPeriod } from "@/domain/cycle/calculations";
import { evaluateCycleConfidence } from "@/domain/cycle/confidence";
import { CycleConfidenceResult, CyclePhase, PeriodPrediction } from "@/domain/cycle/types"
import { useLiveQuery } from "dexie-react-hooks";

interface CyclePosition {
    cycleDay: number | null
    phase: CyclePhase | null
    phaseDay: { current: number; total: number } | null
    nextPeriod: PeriodPrediction | null
    confidence: CycleConfidenceResult
    isLoading: boolean
}

const DEFAULT_CONFIDENCE: CycleConfidenceResult = {
    canPredict: false,
    predictionLabel: null,
    displayEmphasis: 'hidden',
    uncertaintyReason: null
}

export const useCyclePosition = (today: string): CyclePosition => {
    // reactive query: re-runs when periods table changes
    const periods = useLiveQuery(() => periodsRepository.getAll())

    // reactive query: re-runs when settings changes
    const settings = useLiveQuery(() => cycleSettingsRepository.get())

    // still loading from IndexedDB
    if (periods === undefined || settings === undefined) {
        return {
            cycleDay: null,
            phase: null,
            phaseDay: null,
            nextPeriod: null,
            confidence: DEFAULT_CONFIDENCE,
            isLoading: true
        }
    }

    // calculate cycle day
    const cycleDay = calculateCycleDay(periods, today)

    // evaluate confidence
    const confidence = evaluateCycleConfidence(periods, settings)

    // predict next period
    const nextPeriod = predictNextPeriod(periods, settings, today)

    // estimate phase (only if we have cycle day and effective length)
    let phase: CyclePhase | null = null
    let phaseDay: { current: number; total: number } | null = null

    if (cycleDay !== null) {
        const effectiveLength = getEffectiveCycleLength(settings, periods)
        if (effectiveLength) {
            const { duration: periodDuration } = getEffectivePeriodDuration(periods, settings)
            const phaseResult = estimateCyclePhase(
                cycleDay,
                effectiveLength.length,
                periodDuration
            )

            if (phaseResult.success) {
                phase = phaseResult.phase
                const rangeLength = phaseResult.dayRange.end - phaseResult.dayRange.start + 1
                const dayInPhase = cycleDay - phaseResult.dayRange.start + 1
                phaseDay = { current: dayInPhase, total: rangeLength }
            }
        }
    }

    return {
        cycleDay,
        phase,
        phaseDay,
        nextPeriod,
        confidence,
        isLoading: false
    }

}