import { recommendationHistoryRepository } from "@/data/repositories/recommendationHisotry"
import { generateRecommendations } from "@/domain/recommendations/engine"
import { MatchedRecommendation, RecommendationContext } from "@/domain/recommendations/types"
import { useCheckIn } from "@/features/checkin"
import { useCyclePosition } from "@/features/cycle/hooks/useCyclePosition"
import { getLocalToday } from "@/utils/dates"
import { useLiveQuery } from "dexie-react-hooks"
import { useCallback, useEffect, useRef, useState } from "react"

interface UseRecommendationsResult {
    recommendations: MatchedRecommendation[]
    isLoading: boolean
    dismiss: (recommendationId: string) => Promise<void>
    refresh: () => void
}

const buildContext = (
    phase: ReturnType<typeof useCyclePosition>['phase'],
    checkIn: ReturnType<typeof useCheckIn>['todayCheckIn']
): RecommendationContext => {
    const today = getLocalToday()

    return {
        phase,
        symptoms: checkIn?.symptoms ?? null,
        energy: checkIn?.energy ?? null,
        flow: checkIn?.flow ?? null,
        today,
    }
}

export const useRecommendations = (): UseRecommendationsResult => {
    const today = getLocalToday()

    const { phase, isLoading: loadingCycle } = useCyclePosition(today)
    const { todayCheckIn, isLoading: loadingCheckIn } = useCheckIn()

    // Track dismissed IDs reactively
    const dismissedIds = useLiveQuery(
        () => recommendationHistoryRepository.getDismissedIds(today),
        [today]
    )

    const [recommendations, setRecommendations] = useState<MatchedRecommendation[]>([])
    const [refreshKey, setRefreshKey] = useState(0)

    // Track what we've recorded as shown to avoid duplicate writes
    const recordedRef = useRef<Set<string>>(new Set())

    const isLoading = loadingCycle || loadingCheckIn || dismissedIds === undefined || todayCheckIn === undefined

    // Generate recommendations when inputs change
    useEffect(() => {
        if (isLoading) return

        const context = buildContext(phase, todayCheckIn)
        const results = generateRecommendations(context, {
            excludeIds: dismissedIds,
        })

        setRecommendations(results)

        // Record newly shown recommendations
        const newIds = results
            .map(r => r.definition.id)
            .filter(id => !recordedRef.current.has(id))

        if (newIds.length > 0) {
            recommendationHistoryRepository.recordShown(today, newIds)
            newIds.forEach(id => recordedRef.current.add(id))
        }
    }, [isLoading, phase, todayCheckIn, dismissedIds, refreshKey, today])

    // Dismiss handler
    const dismiss = useCallback(async (recommendationId: string) => {
        await recommendationHistoryRepository.recordDismissed(today, recommendationId)
        // useLiveQuery will update dismissedIds, triggering re-generation
    }, [today])

    // Manual refresh
    const refresh = useCallback(() => {
        setRefreshKey(k => k + 1)
    }, [])

    return {
        recommendations,
        isLoading,
        dismiss,
        refresh,
    }
}