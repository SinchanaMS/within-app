import { Period, PeriodRecord } from "@/domain/cycle/types"
import { usePeriods } from "@/features/periods/hooks/usePeriods"
import React, { useState } from "react"
import styles from "./Periods.module.css"
import { Link } from "react-router-dom"
import { PeriodForm } from "@/features/periods/components/PeriodForm"
import { PeriodList } from "@/features/periods/components/PeriodList"

const Periods = () => {
  const { periods, isLoading, createPeriod, updatePeriod, deletePeriod } =
    usePeriods()

  const [editingPeriod, setEditingPeriod] = useState<PeriodRecord | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)


  const handleSubmit = async (data: Period) => {
    setFormError(null)

    try {
      if (editingPeriod) {
        await updatePeriod(editingPeriod.id, data)
        setEditingPeriod(null)
      } else {
        await createPeriod(data)
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save period')
      throw err
    }
  }

   const handleCancel = () => {
    setEditingPeriod(null)
    setFormError(null)
  }

  const handleEdit = (period: PeriodRecord) => {
    setEditingPeriod(period)
    setFormError(null)
    setDeleteError(null)
  }

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm('Are you sure you want to delete this period?')
    if (!confirmed) return

    setDeleteError(null)

    try {
      await deletePeriod(id)
      if (editingPeriod?.id === id) {
        setEditingPeriod(null)
        setFormError(null)
      }
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete period')
    }
  }
  
  if (isLoading) {
    return (
      <main className={styles.page}>
        <p>Loading...</p>
      </main>
    )
  }

  const initialFormData = editingPeriod
    ? { startDate: editingPeriod.startDate, endDate: editingPeriod.endDate }
    : undefined

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.backLink}>
          ← Back
        </Link>
        <h1>Periods</h1>
      </header>

      <PeriodForm
        initialData={initialFormData}
        onSubmit={handleSubmit}
        onCancel={editingPeriod ? handleCancel : undefined}
        error={formError}
        isEditing={editingPeriod !== null}
      />

      {deleteError && (
        <p role="alert" className={styles.deleteError}>
          {deleteError}
        </p>
      )}

      {periods && periods.length > 0 ? (
        <PeriodList
          periods={periods}
          onEdit={handleEdit}
          onDelete={handleDelete}
          editingId={editingPeriod?.id ?? null}
        />
      ) : (
        <p className={styles.empty}>No periods logged yet.</p>
      )}
    </main>
  )
}

export default Periods
