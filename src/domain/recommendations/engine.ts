/* What it does:
1. Checks exclusions first (any match = excluded)
2. Checks positive conditions (all present types must be satisfied)
3. Scores matched recommendations
4. Sorts by score, then priority, then id
5. Deduplicates by category
6. Returns top N with explanations */

import { RECOMMENDATION_CATALOG } from "./catalog"
import { buildExplanation } from "./explanations"
import { MatchedRecommendation, RecommendationContext, RecommendationDefinition, MatchedInput, RecommendationConditions } from "./types"


interface MatchResult {
    matches: boolean
    matchedInputs: MatchedInput[]
}

interface GenerateOptions {
    maxTotal?: number
    maxPerCategory?: number
    excludeIds?: string[]
}


// --- Scoring ---

const calculateScore = (matchedInputs: MatchedInput[]): number => {
    if (matchedInputs.length === 0) return 0

    // Collect unique condition types
    const types = new Set(matchedInputs.map(i => i.type))

    // Sum bonuses (each type counts once)
    let score = 0
    if (types.has('symptom')) score += 10
    if (types.has('energy')) score += 6
    if (types.has('flow')) score += 6
    if (types.has('phase')) score += 3

    // +1 for each additional matched input beyond the first
    score += matchedInputs.length - 1

    return score
}

const matchesConditions = (
    conditions: RecommendationConditions,
    context: RecommendationContext
): MatchResult => {
    const matchedInputs: MatchedInput[] = []

    // 1. Check exclusions first (any match = excluded)
    if (conditions.excludePhases?.length && context.phase !== null) {
        if (conditions.excludePhases.includes(context.phase)) {
            return { matches: false, matchedInputs: [] }
        }
    }

    if (conditions.excludeSymptoms?.length && context.symptoms !== null) {
        for (const symptom of context.symptoms) {
            if (conditions.excludeSymptoms.includes(symptom.symptomId)) {
                return { matches: false, matchedInputs: [] }
            }
        }
    }
    // 2. Check positive conditions
    // If no positive conditions, universal recommendations
    const hasPositiveConditions =
        conditions.phases?.length ||
        conditions.symptoms?.length ||
        conditions.energyRange ||
        conditions.flow?.length

    if (!hasPositiveConditions) {
        return { matches: true, matchedInputs: [] }
    }

    // Each present condition type must be satisfied

    // Phase condition
    if (conditions.phases?.length) {
        if (context.phase === null) {
            return { matches: false, matchedInputs: [] }
        }
        if (!conditions.phases.includes(context.phase)) {
            return { matches: false, matchedInputs: [] }
        }
        matchedInputs.push({ type: 'phase', value: context.phase })
    }

    // Symptom condition
    if (conditions.symptoms?.length) {
        if (context.symptoms === null || context.symptoms.length === 0) {
            return { matches: false, matchedInputs: [] }
        }
        const minSeverity = conditions.symptomSeverityMin ?? 1
        const matchedSymptoms = context.symptoms.filter(
            s => conditions.symptoms!.includes(s.symptomId) && s.severity >= minSeverity
        )
        if (matchedSymptoms.length === 0) {
            return { matches: false, matchedInputs: [] }
        }
        for (const s of matchedSymptoms) {
            matchedInputs.push({ type: 'symptom', value: s.symptomId })
        }
    }

    // Energy condition
    if (conditions.energyRange) {
        if (context.energy === null) {
            return { matches: false, matchedInputs: [] }
        }
        if (context.energy < conditions.energyRange.min || context.energy > conditions.energyRange.max) {
            return { matches: false, matchedInputs: [] }
        }
        matchedInputs.push({ type: 'energy', value: String(context.energy) })
    }

    // Flow condition
    if (conditions.flow?.length) {
        if (context.flow === null) {
            return { matches: false, matchedInputs: [] }
        }
        if (!conditions.flow.includes(context.flow)) {
            return { matches: false, matchedInputs: [] }
        }
        matchedInputs.push({ type: 'flow', value: context.flow })
    }

    return { matches: true, matchedInputs }
}

export const generateRecommendations = (
    context: RecommendationContext,
    options: GenerateOptions = {}
): MatchedRecommendation[] => {
    const { maxTotal = 5, maxPerCategory = 2, excludeIds = [] } = options

    // 1. Filter and match
    const matched: Array<{
        definition: RecommendationDefinition
        matchedInputs: MatchedInput[]
        score: number
    }> = []

    for (const definition of RECOMMENDATION_CATALOG) {
        if (excludeIds.includes(definition.id)) continue

        const result = matchesConditions(definition.conditions, context)
        if (!result.matches) continue

        const score = calculateScore(result.matchedInputs)
        matched.push({ definition, matchedInputs: result.matchedInputs, score })
    }

    // 2. Sort: score desc, priority desc, id asc
    matched.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score
        if (b.definition.priority !== a.definition.priority) {
            return b.definition.priority - a.definition.priority
        }
        return a.definition.id.localeCompare(b.definition.id)
    })

    // 3. Deduplicate by category
    const categoryCount: Record<string, number> = {}
    const deduplicated: typeof matched = []

    for (const item of matched) {
        const cat = item.definition.category
        const count = categoryCount[cat] ?? 0
        if (count < maxPerCategory) {
            deduplicated.push(item)
            categoryCount[cat] = count + 1
        }
    }

    // 4. Take top N and build explanations
    return deduplicated.slice(0, maxTotal).map(item => ({
        definition: item.definition,
        matchedInputs: item.matchedInputs,
        score: item.score,
        explanation: buildExplanation(
            item.definition.explanationTemplate,
            item.matchedInputs,
            context
        ),
    }))
}