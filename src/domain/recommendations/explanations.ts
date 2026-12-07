import { ENERGY_LABELS } from "../checkin/constants"
import { MatchedInput, RecommendationContext } from "./types"

const getEnergyLabel = (energy: number): string => {
    return ENERGY_LABELS[energy as keyof typeof ENERGY_LABELS]?.toLowerCase() ?? String(energy)
}

const formatSymptomList = (symptoms: string[]): string => {
    if (symptoms.length === 0) return ''
    if (symptoms.length === 1) return symptoms[0]
    if (symptoms.length === 2) return `${symptoms[0]} and ${symptoms[1]}`

    const allButLast = symptoms.slice(0, -1).join(', ')
    const last = symptoms[symptoms.length - 1]
    return `${allButLast}, and ${last}`
}

const getMatchedSymptoms = (matchedInputs: MatchedInput[]): string[] => {
    return matchedInputs
        .filter(i => i.type === 'symptom')
        .map(i => i.value.replace(/-/g, ' '))
}

const getMatchedValue = (matchedInputs: MatchedInput[], type: MatchedInput['type']): string | undefined => {
    return matchedInputs.find(i => i.type === type)?.value
}

export const buildExplanation = (
    template: string,
    matchedInputs: MatchedInput[],
    context: RecommendationContext
): string => {
    let result = template

    // {{phase}} - only if phase was a matched input
    const matchedPhase = getMatchedValue(matchedInputs, 'phase')
    if (matchedPhase) {
        result = result.replace(/\{\{phase\}\}/g, matchedPhase)
    }

    // {{symptom}} - first matched symptom
    const matchedSymptoms = getMatchedSymptoms(matchedInputs)
    if (matchedSymptoms.length > 0) {
        result = result.replace(/\{\{symptom\}\}/g, matchedSymptoms[0])
    }

    // {{symptoms}} - formatted list of matched symptoms
    if (matchedSymptoms.length > 0) {
        result = result.replace(/\{\{symptoms\}\}/g, formatSymptomList(matchedSymptoms))
    }

    // {{energy}} - only if energy was a matched input
    const matchedEnergy = getMatchedValue(matchedInputs, 'energy')
    if (matchedEnergy && context.energy !== null) {
        result = result.replace(/\{\{energy\}\}/g, getEnergyLabel(context.energy))
    }

    // {{flow}} - only if flow was a matched input
    const matchedFlow = getMatchedValue(matchedInputs, 'flow')
    if (matchedFlow) {
        result = result.replace(/\{\{flow\}\}/g, matchedFlow)
    }

    return result
}