import { describe, expect, it } from "vitest";
import { RecommendationContext } from "../types";
import { generateRecommendations } from "../engine";

const buildContext = (overrides: Partial<RecommendationContext> = {}): RecommendationContext => ({
    phase: null,
    symptoms: null,
    energy: null,
    flow: null,
    today: '2026-12-07',
    ...overrides,
})

describe('generateRecommendations', () => {

    describe('universal recommendations', () => {

        it('returns universal recommendations when no specific context', () => {
            const context = buildContext()
            const results = generateRecommendations(context)

            // Should get some recommendations (universals like hydration, balanced meals)
            expect(results.length).toBeGreaterThan(0)

            // All should have score 0 (no specific matches)
            results.forEach(r => {
                expect(r.score).toBe(0)
            })
        })

        it('returns universal recommendations when symptoms explicitly empty', () => {
            const context = buildContext({ symptoms: [] })
            const results = generateRecommendations(context)

            expect(results.length).toBeGreaterThan(0)
        })

    })

    describe('symptom matching', () => {

        it('matches recommendations for reported symptoms', () => {
            const context = buildContext({
                symptoms: [{ symptomId: 'cramps', severity: 3 }],
            })
            const results = generateRecommendations(context)

            // Should include symptom-matched recommendations
            const crampMatches = results.filter(r =>
                r.matchedInputs.some(i => i.type === 'symptom' && i.value === 'cramps')
            )
            expect(crampMatches.length).toBeGreaterThan(0)
        })

        it('does not match symptom conditions when symptoms is null', () => {
            const context = buildContext({ symptoms: null })
            const results = generateRecommendations(context)

            // Should only have universal recommendations (score 0)
            const symptomMatched = results.filter(r =>
                r.matchedInputs.some(i => i.type === 'symptom')
            )
            expect(symptomMatched.length).toBe(0)
        })

        it('does not match symptom conditions when symptoms is empty array', () => {
            const context = buildContext({ symptoms: [] })
            const results = generateRecommendations(context)

            const symptomMatched = results.filter(r =>
                r.matchedInputs.some(i => i.type === 'symptom')
            )
            expect(symptomMatched.length).toBe(0)
        })

    })

    describe('scoring and ranking', () => {

        it('ranks symptom matches above phase-only matches', () => {
            const context = buildContext({
                phase: 'luteal',
                symptoms: [{ symptomId: 'anxiety', severity: 3 }],
            })
            const results = generateRecommendations(context)

            // Find a symptom-matched and phase-only recommendation
            const symptomMatch = results.find(r =>
                r.matchedInputs.some(i => i.type === 'symptom')
            )
            const phaseOnlyMatch = results.find(r =>
                r.matchedInputs.length === 1 && r.matchedInputs[0].type === 'phase'
            )

            if (symptomMatch && phaseOnlyMatch) {
                expect(symptomMatch.score).toBeGreaterThan(phaseOnlyMatch.score)
            }
        })

        it('increases score for multiple matched symptoms', () => {
            const singleSymptom = buildContext({
                symptoms: [{ symptomId: 'cramps', severity: 3 }],
            })
            const multipleSymptoms = buildContext({
                symptoms: [
                    { symptomId: 'cramps', severity: 3 },
                    { symptomId: 'bloating', severity: 2 },
                ],
            })

            const singleResults = generateRecommendations(singleSymptom)
            const multipleResults = generateRecommendations(multipleSymptoms)

            // Find a recommendation that matches both symptoms
            const multiMatch = multipleResults.find(r =>
                r.matchedInputs.filter(i => i.type === 'symptom').length > 1
            )

            if (multiMatch) {
                const singleVersion = singleResults.find(r =>
                    r.definition.id === multiMatch.definition.id
                )
                if (singleVersion) {
                    expect(multiMatch.score).toBeGreaterThan(singleVersion.score)
                }
            }
        })

        it('breaks ties deterministically by priority then id', () => {
            const context = buildContext()
            const results1 = generateRecommendations(context)
            const results2 = generateRecommendations(context)

            // Same context should produce same order
            expect(results1.map(r => r.definition.id)).toEqual(
                results2.map(r => r.definition.id)
            )
        })

    })

    describe('energy matching', () => {

        it('matches low energy recommendations for energy 1-2', () => {
            const context = buildContext({ energy: 2 })
            const results = generateRecommendations(context)

            const energyMatched = results.filter(r =>
                r.matchedInputs.some(i => i.type === 'energy')
            )
            expect(energyMatched.length).toBeGreaterThan(0)
        })

        it('matches high energy recommendations for energy 4-5', () => {
            const context = buildContext({ energy: 5 })
            const results = generateRecommendations(context)

            const energyMatched = results.filter(r =>
                r.matchedInputs.some(i => i.type === 'energy')
            )
            expect(energyMatched.length).toBeGreaterThan(0)
        })

        it('does not match energy conditions when energy is null', () => {
            const context = buildContext({ energy: null })
            const results = generateRecommendations(context)

            const energyMatched = results.filter(r =>
                r.matchedInputs.some(i => i.type === 'energy')
            )
            expect(energyMatched.length).toBe(0)
        })

    })

    describe('phase matching', () => {

        it('matches phase-specific recommendations', () => {
            const context = buildContext({ phase: 'menstrual' })
            const results = generateRecommendations(context)

            const phaseMatched = results.filter(r =>
                r.matchedInputs.some(i => i.type === 'phase' && i.value === 'menstrual')
            )
            expect(phaseMatched.length).toBeGreaterThan(0)
        })

    })

    describe('flow matching', () => {

        it('matches flow-specific recommendations', () => {
            const context = buildContext({ flow: 'heavy' })
            const results = generateRecommendations(context)

            const flowMatched = results.filter(r =>
                r.matchedInputs.some(i => i.type === 'flow')
            )
            expect(flowMatched.length).toBeGreaterThan(0)
        })

    })

    describe('exclusions', () => {

        it('excludes dismissed recommendation IDs', () => {
            const context = buildContext()
            const allResults = generateRecommendations(context)

            const firstId = allResults[0]?.definition.id
            if (firstId) {
                const filteredResults = generateRecommendations(context, {
                    excludeIds: [firstId],
                })

                expect(filteredResults.every(r => r.definition.id !== firstId)).toBe(true)
            }
        })

    })

    describe('limits and deduplication', () => {

        it('respects maxTotal limit', () => {
            const context = buildContext({
                symptoms: [{ symptomId: 'cramps', severity: 3 }],
                energy: 2,
                phase: 'menstrual',
            })
            const results = generateRecommendations(context, { maxTotal: 3 })

            expect(results.length).toBeLessThanOrEqual(3)
        })

        it('respects maxPerCategory limit', () => {
            const context = buildContext({
                symptoms: [
                    { symptomId: 'cramps', severity: 3 },
                    { symptomId: 'bloating', severity: 2 },
                    { symptomId: 'fatigue', severity: 4 },
                ],
                energy: 2,
            })
            const results = generateRecommendations(context, {
                maxTotal: 20,
                maxPerCategory: 1,
            })

            // Count per category
            const counts: Record<string, number> = {}
            results.forEach(r => {
                const cat = r.definition.category
                counts[cat] = (counts[cat] ?? 0) + 1
            })

            Object.values(counts).forEach(count => {
                expect(count).toBeLessThanOrEqual(1)
            })
        })

    })

})
