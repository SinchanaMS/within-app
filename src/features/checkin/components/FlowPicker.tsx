import { FlowLevel } from "@/domain/checkin/types"
import styles from "./FlowPicker.module.css"
import { FLOW_LABELS } from "@/domain/checkin/constants"

interface FlowPickerProps {
  // Current selection — undefined means not recorded (or not on period)
  value: FlowLevel | undefined
  // Called when user selects or clears
  onChange: (flow: FlowLevel | undefined) => void
}

const FLOW_OPTIONS = (Object.keys(FLOW_LABELS) as FlowLevel[]).map((value) => ({
  value,
  label: FLOW_LABELS[value],
}))

export const FlowPicker = ({ value, onChange }: FlowPickerProps) => {
    
  const handleSelect = (flow: FlowLevel) => {
    // Toggle: if already selected, deselect
    onChange(value === flow ? undefined : flow)
  }

  return (
    <section className={styles.picker}>
      <h3>
        Period Flow <span className={styles.optional}>(optional)</span>
      </h3>

      <div className={styles.options}>
        {FLOW_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => handleSelect(option.value)}
            className={`${styles.optionBtn} ${value === option.value ? styles.selected : ""}`}
            aria-pressed={value === option.value}
          >
            {option.label}
          </button>
        ))}
      </div>
    </section>
  )
}
