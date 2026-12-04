import { CheckInRecord } from "@/domain/checkin/types"
import { getSymptomById } from "@/domain/symptoms/catalog"
import styles from "./CheckInCard.module.css"
import { formatDisplayDate } from "@/utils/dates"
import { ENERGY_LABELS, FLOW_LABELS } from "@/domain/checkin/constants"

interface CheckInCardProps {
  checkIn: CheckInRecord
  onDelete: () => void
}

export const CheckInCard = ({ checkIn, onDelete }: CheckInCardProps) => {
  const symptomsList =
    checkIn.symptoms && checkIn.symptoms.length > 0
      ? checkIn.symptoms
          .map((s) => {
            const def = getSymptomById(s.symptomId)
            return `${def?.label ?? s.symptomId} (${s.severity}/5)`
          })
          .join(", ")
      : null

  const handleDelete = () => {
    const confirmed = window.confirm("Delete this check-in?")
    if (confirmed) {
      onDelete()
    }
  }

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <time className={styles.date}>{formatDisplayDate(checkIn.date)}</time>
        <button
          type="button"
          onClick={handleDelete}
          className={styles.deleteBtn}
          aria-label="Delete check-in"
        >
          Delete
        </button>
      </header>

      <div className={styles.content}>
        {symptomsList && (
          <p className={styles.row}>
            <span className={styles.label}>Symptoms:</span> {symptomsList}
          </p>
        )}

        {checkIn.symptoms && checkIn.symptoms.length === 0 && (
          <p className={styles.row}>No symptoms</p>
        )}

        {checkIn.energy && (
          <p className={styles.row}>
            <span className={styles.label}>Energy:</span>{" "}
            {ENERGY_LABELS[checkIn.energy]} ({checkIn.energy}/5)
          </p>
        )}

        {checkIn.flow && (
          <p className={styles.row}>
            <span className={styles.label}>Flow:</span>{" "}
            {FLOW_LABELS[checkIn.flow]}
          </p>
        )}

        {checkIn.notes && <p className={styles.notes}>"{checkIn.notes}"</p>}

        {!symptomsList &&
          !(checkIn.symptoms && checkIn.symptoms.length === 0) &&
          !checkIn.energy &&
          !checkIn.flow &&
          !checkIn.notes && <p className={styles.empty}>No details recorded</p>}
      </div>
    </article>
  )
}
