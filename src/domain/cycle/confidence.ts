import { calculateCycleIntervals, calculateIntervalVariability, getEffectiveCycleLength } from "./calculations"
import { CycleConfidenceResult, CycleSettings, Period } from "./types"

const VARIABILITY_THRESHOLD_DAYS = 3
const MIN_INTERVALS_FOR_PREDICTED = 3


/**
 * Evaluate confidence in cycle predictions.
 *
 * Decision table:
 * | Intervals | Source     | Variability | Irregular | Label          |
 * |-----------|------------|-------------|-----------|----------------|
 * | -         | null       | -           | -         | (can't predict)|
 * | 0         | provided   | -           | -         | Rough estimate |
 * | 1+        | provided   | -           | -         | Estimated      |
 * | 2+        | calculated | -           | -         | Estimated      |
 * | 3+        | calculated | ≤3 days     | No        | Predicted      |
 * | 3+        | calculated | >3 days     | -         | Estimated      |
 * | 3+        | calculated | ≤3 days     | Yes       | Estimated      |
 */


export const evaluateCycleConfidence = (periods: Period[], settings: CycleSettings): CycleConfidenceResult => {
    const effectiveLength = getEffectiveCycleLength(settings, periods)

    // no cycle length = cannot predict
    if (!effectiveLength) {
        return {
            canPredict: false,
            predictionLabel: null,
            displayEmphasis: 'hidden',
            uncertaintyReason: 'Not enough data to make predictions.'
        }
    }

    const intervals = calculateCycleIntervals(periods)
    const intervalCount = intervals.length
    const variability = calculateIntervalVariability(intervals)
    const isIrregular = settings.userReportedIrregular === true

    // using provided cycle length
    if (effectiveLength.source === 'provided') {
        if (intervalCount === 0) {
            return {
                canPredict: true,
                predictionLabel: 'Rough estimate',
                displayEmphasis: 'subtle',
                uncertaintyReason: 'Based only on your provided cycle length.'
            }
        }

        return {
            canPredict: true,
            predictionLabel: 'Estimated',
            displayEmphasis: 'normal',
            uncertaintyReason: 'Based on your provided cycle length.'
        }
    }


    // using calculated cycle length 
    const hasEnoughIntervals = intervalCount >= MIN_INTERVALS_FOR_PREDICTED
    const isLowVariability = variability !== undefined && variability <= VARIABILITY_THRESHOLD_DAYS
    const qualifiesForPredicted = hasEnoughIntervals && isLowVariability && !isIrregular

    if (qualifiesForPredicted) {
        return {
            canPredict: true,
            predictionLabel: 'Predicted',
            displayEmphasis: 'normal',
            uncertaintyReason: null
        }
    }

    // Doesn't qualify - figure out why
    let reason: string
    if (!hasEnoughIntervals) {
        const periodsNeeded = MIN_INTERVALS_FOR_PREDICTED + 1 - periods.length
        reason = periodsNeeded > 0
            ? `Log ${periodsNeeded} more period${periodsNeeded > 1 ? 's' : ''} to improve accuracy.`
            : 'Based on limited cycle history.'
    } else if (isIrregular) {
        reason = 'You indicated your cycles are irregular.'
    } else if (variability !== undefined && variability > VARIABILITY_THRESHOLD_DAYS) {
        reason = 'Your cycle length varies more than usual.'
    } else {
        reason = 'Based on your recorded cycle history.'
    }

    return {
        canPredict: true,
        predictionLabel: 'Estimated',
        displayEmphasis: 'normal',
        uncertaintyReason: reason
    }
}