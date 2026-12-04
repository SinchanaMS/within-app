import { SymptomEntry } from "@/domain/symptoms/types"
import styles from "./SymptomPicker.module.css"
import {
  CATEGORY_LABELS,
  SYMPTOM_CATALOG,
  SYMPTOM_CATEGORIES,
} from "@/domain/symptoms/catalog"

interface SymptomPickerProps {
  // Current selections — parent owns this state
  selected: SymptomEntry[]
  // Called when user selects/deselects or changes severity
  onChange: (symptoms: SymptomEntry[]) => void
}

export const SymptomPicker = ({ selected, onChange }: SymptomPickerProps) => {

  const getEntry = (id: string): SymptomEntry | undefined =>
    selected.find((s) => s.symptomId === id)

  const handleToggle = (id: string) => {
    const existing = getEntry(id)

    if (existing) {
      onChange(selected.filter((s) => s.symptomId !== id))
    } else {
      // Select: add with default severity 3 (middle of 1-5)
      onChange([...selected, { symptomId: id, severity: 3 }])
    }
  }

  const handleSeverityChange = (id: string, severity: 1 | 2 | 3 | 4 | 5) => {
    onChange(selected.map((s) => (s.symptomId === id ? { ...s, severity } : s)))
  }

  return (
    <section className={styles.picker}>
      <h3>Symptoms</h3>

      {/* Loop through each category */}
      {SYMPTOM_CATEGORIES.map((category) => {
        // Filter catalog to get symptoms in this category
        const symptoms = SYMPTOM_CATALOG.filter((s) => s.category === category)

        return (
          <div key={category} className={styles.category}>
            <h4>{CATEGORY_LABELS[category]}</h4>

            <div className={styles.symptoms}>
              {symptoms.map((symptom) => {
                const entry = getEntry(symptom.id)
                const isSelected = entry !== undefined

                return (
                  <div key={symptom.id} className={styles.symptomItem}>
                    {/* Symptom chip — tap to toggle */}
                    <button
                      type="button"
                      onClick={() => handleToggle(symptom.id)}
                      className={`${styles.chip} ${isSelected ? styles.selected : ""}`}
                      aria-pressed={isSelected}
                    >
                      {symptom.label}
                    </button>

                    {/* Severity slider — only shown when selected */}
                    {isSelected && (
                      <div className={styles.severity}>
                        <span className={styles.severityLabel}>Severity:</span>
                        <div className={styles.severityButtons}>
                          {([1, 2, 3, 4, 5] as const).map((level) => (
                            <button
                              key={level}
                              type="button"
                              onClick={() =>
                                handleSeverityChange(symptom.id, level)
                              }
                              className={`${styles.severityBtn} ${
                                entry.severity === level
                                  ? styles.severityActive
                                  : ""
                              }`}
                              aria-label={`Severity ${level}`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </section>
  )
}
