export type SymptomCategory = 'physical' | 'mental' | 'emotional' | 'sleep'

export interface SymptomDefinition {
    id: string
    category: SymptomCategory
    label: string
}

export interface SymptomEntry {
    symptomId: string
    severity: 1 | 2 | 3 | 4 | 5
}
