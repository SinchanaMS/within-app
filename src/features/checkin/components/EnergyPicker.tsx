import { EnergyLevel } from "@/domain/checkin/types"
import styles from "./EnergyPicker.module.css"
import { ENERGY_LABELS } from "@/domain/checkin/constants"

interface EnergyPickerProps {
  // Current selection — undefined means not recorded
  value: EnergyLevel | undefined
  onChange: (energy: EnergyLevel | undefined) => void
}

export const EnergyPicker = ({ value, onChange }: EnergyPickerProps) => {
    
  const handleSelect = (level: EnergyLevel) => {
    // If already selected, deselect (set to undefined)
    // Otherwise, select this level
    onChange(value === level ? undefined : level)
  }

  return (
    <section className={styles.picker}>
      <h3>
        Energy Level <span className={styles.optional}>(optional)</span>
      </h3>

      <div className={styles.levels}>
        {([1, 2, 3, 4, 5] as const).map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => handleSelect(level)}
            className={`${styles.levelBtn} ${value === level ? styles.selected : ""}`}
            aria-pressed={value === level}
          >
            <span className={styles.number}>{level}</span>
            <span className={styles.label}>{ENERGY_LABELS[level]}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
