import { PeriodRecord } from "@/domain/cycle/types"
import { PeriodListItem } from "./PeriodListItem"
import styles from "./PeriodList.module.css"

interface PeriodListProps {
  periods: PeriodRecord[]
  onEdit: (period: PeriodRecord) => void
  onDelete: (id: number) => void
  editingId: number | null
}

export const PeriodList = ({
  periods,
  onEdit,
  onDelete,
  editingId,
}: PeriodListProps) => {
  return (
    <section className={styles.section}>
      <h2>Period History</h2>

      <ul className={styles.list}>
        {periods.map((period) => (
          <PeriodListItem
            key={period.id}
            period={period}
            onEdit={() => onEdit(period)}
            onDelete={() => onDelete(period.id)}
            isEditing={editingId === period.id}
            disableActions={editingId !== null && editingId !== period.id}
          />
        ))}
      </ul>
    </section>
  )
}