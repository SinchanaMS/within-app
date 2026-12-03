import { Period } from "@/domain/cycle/types"
import { getLocalToday } from "@/utils/dates"
import { useEffect, useState } from "react"
import styles from "./PeriodForm.module.css"

interface PeriodFormProps {
  initialData?: Period
  onSubmit: (data: Period) => Promise<void>
  onCancel?: () => void
  error: string | null
  isEditing: boolean
}

export const PeriodForm = ({
  initialData,
  onSubmit,
  onCancel,
  error,
  isEditing,
}: PeriodFormProps) => {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const today = getLocalToday()

  useEffect(() => {
    if (initialData) {
      setStartDate(initialData.startDate)
      setEndDate(initialData.endDate ?? "")
    } else {
      setStartDate("")
      setEndDate("")
    }
  }, [initialData])

  const handleSubmit = async(e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

     try {
      await onSubmit({
        startDate,
        endDate: endDate || undefined,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const canSubmit = startDate !== '' && !isSubmitting

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2>{isEditing ? "Edit Period" : "Log Period"}</h2>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      <div className={styles.field}>
        <label htmlFor="start-date">Start date</label>
        <input
          type="date"
          id="start-date"
          value={startDate}
          max={today}
          onChange={(e) => setStartDate(e.target.value)}
          required
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="end-date">End date (optional)</label>
        <input
          type="date"
          id="end-date"
          value={endDate}
          min={startDate || undefined}
          max={today}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

       <div className={styles.actions}>
        {isEditing && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={styles.btnSecondary}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={!canSubmit}
          className={styles.btnPrimary}
        >
          {isSubmitting ? 'Saving...' : isEditing ? 'Save' : 'Add Period'}
        </button>
      </div>
    </form>
  )
}

