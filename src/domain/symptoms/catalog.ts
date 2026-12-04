import { SymptomCategory, SymptomDefinition } from "./types";

export const SYMPTOM_CATALOG: readonly SymptomDefinition[] = [
    // Physical
    { id: 'cramps', label: 'Cramps', category: 'physical' },
    { id: 'bloating', label: 'Bloating', category: 'physical' },
    { id: 'headache', label: 'Headache', category: 'physical' },
    { id: 'breast-tenderness', label: 'Breast tenderness', category: 'physical' },

    // Mental
    { id: 'brain-fog', label: 'Brain fog', category: 'mental' },
    { id: 'difficulty-concentrating', label: 'Difficulty concentrating', category: 'mental' },

    // Emotional
    { id: 'irritability', label: 'Irritability', category: 'emotional' },
    { id: 'anxiety', label: 'Anxiety', category: 'emotional' },
    { id: 'mood-changes', label: 'Mood changes', category: 'emotional' },

    // Sleep
    { id: 'poor-sleep', label: 'Poor sleep', category: 'sleep' },
    { id: 'interrupted-sleep', label: 'Interrupted sleep', category: 'sleep' },
] as const

export const getSymptomById = (id: string): SymptomDefinition | undefined => SYMPTOM_CATALOG.find(s => s.id === id)

export const getSymptomsByCategory = (category: SymptomCategory): SymptomDefinition[] => SYMPTOM_CATALOG.filter(s => s.category === category)

export const isValidSymptomId = (id: string): boolean => SYMPTOM_CATALOG.some(s => s.id === id)

export const SYMPTOM_CATEGORIES: readonly SymptomCategory[] = [
    'physical',
    'mental',
    'emotional',
    'sleep'
] as const

export const CATEGORY_LABELS: Record<SymptomCategory, string> = {
    physical: 'Physical',
    mental: 'Mental',
    emotional: 'Emotional',
    sleep: 'Sleep'
}   