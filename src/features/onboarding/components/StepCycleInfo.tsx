import React from "react"
import styles from "./StepCycleInfo.module.css"

interface StepCycleInfoProps {
  cycleLength: number | null
  periodDuration: number | null
  isIrregular: boolean
  onCycleLengthChange: (value: number | null) => void
  onPeriodDurationChange: (value: number | null) => void
  onIrregularChange: (value: boolean) => void
  onBack: () => void
  onSubmit: () => void
  isSubmitting: boolean
}

const StepCycleInfo = ({
  cycleLength,
  periodDuration,
  isIrregular,
  onCycleLengthChange,
  onPeriodDurationChange,
  onIrregularChange,
  onBack,
  onSubmit,
  isSubmitting,
}: StepCycleInfoProps) => {
  const handleCycleLengthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    onCycleLengthChange(value === "" ? null : parseInt(value, 10))
  }

  const handlePeriodDurationChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = e.target.value
    onPeriodDurationChange(value === "" ? null : parseInt(value, 10))
  }

  return (
    <section className={styles.step}>
      <header>
        <h2 className={styles.title}>Tell us about your cycle</h2>
        <p className={styles.subtitle}>
          All fields are optional. Skip if you're not sure.
        </p>
      </header>

      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="cycle-length">
            Typical cycle length (days)
          </label>
          <input
            className={styles.input}
            type="number"
            id="cycle-length"
            value={cycleLength ?? ""}
            min={14}
            max={60}
            placeholder="e.g., 28"
            onChange={handleCycleLengthChange}
          />
          <span className={styles.hint}>
            From the start of one period to the next
          </span>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="period-duration">
            Typical period duration (days)
          </label>
          <input
            className={styles.input}
            type="number"
            id="period-duration"
            value={periodDuration ?? ""}
            min={1}
            max={10}
            placeholder="e.g., 5"
            onChange={handlePeriodDurationChange}
          />
        </div>
        <div className={styles.checkboxField}>
          <input
            className={styles.checkbox}
            type="checkbox"
            id="irregular"
            checked={isIrregular}
            onChange={(e) => onIrregularChange(e.target.checked)}
          />
          <label className={styles.checkboxLabel} htmlFor="irregular">
            My cycles are irregular or unpredictable
          </label>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            onClick={onBack}
            className={styles.btnSecondary}
          >
            Back
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting}
            className={styles.btnPrimary}
          >
            {isSubmitting ? "Saving..." : "Get Started"}
          </button>
        </div>
      </form>
    </section>
  )
}

export default StepCycleInfo
