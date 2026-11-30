export type SymptomCategory = 'menstrual' | 'pain' | 'digestive' | 'skin' | 'other'

export interface SymptomDefinition {
    id: string
    category: SymptomCategory
    label: string
}

export interface SymptomEntry {
    symptomId: string
    severity: 1 | 2 | 3 | 4 | 5
}

export type EnergyLevel = 'very_low' | 'low' | 'moderate' | 'high' | 'very_high'

export type SleepQuality = 'poor' | 'fair' | 'good' | 'excellent'

export type MoodState = 'calm' | 'anxious' | 'irritable' | 'sad' | 'happy' | 'neutral'

export interface CheckIn {
    id?: number
    date: string               // YYYY-MM-DD
    symptoms: SymptomEntry[]   // physical symptoms with severity
    energyLevel?: EnergyLevel
    sleepQuality?: SleepQuality
    mood?: MoodState[]         // can select multiple
    notes?: string
    createdAt: string          // ISO timestamp
    updatedAt: string          // ISO timestamp
}