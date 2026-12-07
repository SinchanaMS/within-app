import { EnergyLevel, FlowLevel } from "../checkin/types"
import { CyclePhase } from "../cycle/types"
import { SymptomEntry } from "../symptoms/types"

export type RecommendationCategory = 'nutrition' | 'activity' | 'mental' | 'rest' | 'planning'

export interface RecommendationConditions {
    // Cycle based
    phases?: CyclePhase[]

    // Symptom-based
    symptoms?: string[]
    symptomSeverityMin?: 1 | 2 | 3 | 4 | 5

    // Energy-based (range inclusive)
    energyRange?: { min: EnergyLevel; max: EnergyLevel }

    // Flow-based
    flow?: FlowLevel[]

    // Exclusions (always take precedence)
    excludeSymptoms?: string[]
    excludePhases?: CyclePhase[]
}

// Definition (static catalog entry)
export interface RecommendationDefinition {
    id: string
    category: RecommendationCategory
    title: string
    suggestion: string
    explanationTemplate: string
    conditions: RecommendationConditions
    priority: number  // 1-10, used for tie-breaking
    source?: string
    safetyNote?: string
}

export interface MatchedInput {
    type: 'phase' | 'symptom' | 'energy' | 'flow'
    value: string
}

export interface MatchedRecommendation {
    definition: RecommendationDefinition
    explanation: string
    matchedInputs: MatchedInput[]
    score: number
}

export interface RecommendationContext {
    phase: CyclePhase | null
    symptoms: SymptomEntry[] | null  // null = not assessed, [] = explicitly none
    energy: EnergyLevel | null
    flow: FlowLevel | null
    today: string
}

export interface RecommendationHistoryRecord {
    id?: number
    date: string                    // YYYY-MM-DD
    recommendationId: string        // References catalog
    status: 'shown' | 'dismissed'
    shownAt: string                 // ISO timestamp
    dismissedAt?: string            // ISO timestamp, if dismissed
}