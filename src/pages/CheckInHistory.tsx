import { useCheckInHistory } from "@/features/checkin/hooks/useCheckInHistory"
import { useState } from "react"
import styles from "./CheckInHistory.module.css"
import { Link } from "react-router-dom"
import { CheckInCard } from "@/features/checkin/components/CheckInCard"

const CheckInHistory = () => {
  const { checkIns, isLoading, deleteCheckIn } = useCheckInHistory(30)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const handleDelete = async (id: number) => {
    setDeleteError(null)
    try {
      await deleteCheckIn(id)
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete")
    }
  }

  if (isLoading) {
    return (
      <main className={styles.page}>
        <p>Loading...</p>
      </main>
    )
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.backLink}>
          ← Back
        </Link>
        <h1>Check-in History</h1>
      </header>

      {deleteError && (
        <p role="alert" className={styles.error}>
          {deleteError}
        </p>
      )}

      {checkIns && checkIns.length > 0 ? (
        <ul className={styles.list}>
          {checkIns.map((checkIn) => (
            <li key={checkIn.id}>
              <CheckInCard
                checkIn={checkIn}
                onDelete={() => handleDelete(checkIn.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>No check-ins yet.</p>
      )}
    </main>
  )
}

export default CheckInHistory
