import { getLocalToday } from "@/utils/dates"
import styles from "./StepLastPeriod.module.css"

interface StepLastPeriodProps {
  startDate: string
  endDate: string
  onStartDateChange: (value: string) => void
  onEndDateChange: (value: string) => void
  onNext: () => void
  canProceed: boolean
}

const StepLastPeriod = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onNext,
  canProceed,
}: StepLastPeriodProps) => {
  const today = getLocalToday()

  return (
    <section className={styles.step}>
      <header>
        <h2 className={styles.title}>When did your last period start?</h2>
        <p className={styles.subtitle}>
          This helps us estimate where you are in your cycle.
        </p>
      </header>

      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="start-date">
            Start date
          </label>
          <input
            className={styles.input}
            type="date"
            id="start-date"
            value={startDate}
            max={today}
            onChange={(e) => onStartDateChange(e.target.value)}
            required
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="end-date">
            End date (optional)
          </label>
          <input
            className={styles.input}
            type="date"
            id="end-date"
            value={endDate}
            min={startDate || undefined}
            max={today}
            onChange={(e) => onEndDateChange(e.target.value)}
            required
          />
          <span className={styles.hint}>
            Leave blank if unsure or still ongoing
          </span>
        </div>

        <button
          className={styles.btnPrimary}
          type="button"
          onClick={onNext}
          disabled={!canProceed}
        >
          Next
        </button>
      </form>
    </section>
  )
}

export default StepLastPeriod
