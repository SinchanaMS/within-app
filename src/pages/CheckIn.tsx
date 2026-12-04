import { Link, useNavigate } from "react-router-dom"
import styles from "./CheckIn.module.css"
import { useCheckIn } from "@/features/checkin/hooks/useCheckIn"
import { useState } from "react"
import { CheckInForm } from "@/features/checkin/components/CheckInForm"
import type { CheckIn as CheckInType } from "@/domain/checkin/types"

const CheckIn = () => {
  const navigate = useNavigate()
  const { todayCheckIn, isLoading, saveCheckIn } = useCheckIn()

  const [error, setError] = useState<string | null>(null)

  if (isLoading) {
    return (
      <main className={styles.page}>
        <p>Loading...</p>
      </main>
    )
  }

  const isEditing = todayCheckIn !== null

  const initialData: Omit<CheckInType, "date"> | undefined = todayCheckIn
    ? {
        symptoms: todayCheckIn.symptoms,
        energy: todayCheckIn.energy,
        flow: todayCheckIn.flow,
        notes: todayCheckIn.notes,
      }
    : undefined

  const handleSubmit = async (data: Omit<CheckInType, "date">) => {
    setError(null)
    try {
      await saveCheckIn(data)
      navigate("/")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save check-in")
      throw err // Re-throw so form knows submission failed
    }
  }

  const handleCancel = () => {
    navigate("/")
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.backLink}>
          ← Back
        </Link>
        <h1>{isEditing ? "Edit Check-in" : "Daily Check-in"}</h1>
        <p className={styles.subtitle}>How are you feeling today?</p>
      </header>

      <CheckInForm
        initialData={initialData}
        onSubmit={handleSubmit}
        onCancel={isEditing ? handleCancel : undefined}
        error={error}
        isEditing={isEditing}
      />
    </main>
  )
}

export default CheckIn
