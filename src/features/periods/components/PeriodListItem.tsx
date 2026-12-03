import { PeriodRecord } from "@/domain/cycle/types"
import styles from "./PeriodListItem.module.css"

interface PeriodListItemProps {
  period: PeriodRecord
  onEdit: () => void
  onDelete: () => void
  isEditing: boolean
  disableActions: boolean
}

export const PeriodListItem = ({
  period,
  onEdit,
  onDelete,
  isEditing,
  disableActions,
}: PeriodListItemProps) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00")
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const dateRange = period.endDate
    ? `${formatDate(period.startDate)} - ${formatDate(period.endDate)}`
    : formatDate(period.startDate)
    
  return (
    <li className={`${styles.item} ${isEditing ? styles.editing : ""}`}>
      <span className={styles.dates}>{dateRange}</span>

      <div className={styles.actions}>
        <button
          type="button"
          onClick={onEdit}
          disabled={disableActions}
          className={styles.btnAction}
          aria-label="Edit period"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={disableActions}
          className={styles.btnAction}
          aria-label="Delete period"
        >
          Delete
        </button>
      </div>
    </li>
  )
}
