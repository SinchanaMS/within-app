import { CheckIn, EnergyLevel, FlowLevel } from "@/domain/checkin/types"
import { SymptomEntry } from "@/domain/symptoms/types"
import { useEffect, useState } from "react"
import styles from "./CheckInForm.module.css"
import { SymptomPicker } from "./SymptomPicker"
import { EnergyPicker } from "./EnergyPicker"
import { FlowPicker } from "./FlowPicker"

interface CheckInFormProps {
  // Pre-populate form when editing an existing check-in
  initialData?: Omit<CheckIn, "date">
  onSubmit: (data: Omit<CheckIn, "date">) => Promise<void>
  onCancel?: () => void
  error: string | null
  isEditing: boolean
}

export const CheckInForm = ({
  initialData,
  onSubmit,
  onCancel,
  error,
  isEditing,
}: CheckInFormProps) => {
  const [symptoms, setSymptoms] = useState<SymptomEntry[] | undefined>(
    undefined,
  )
  const [energy, setEnergy] = useState<EnergyLevel | undefined>(undefined)
  const [flow, setFlow] = useState<FlowLevel | undefined>(undefined)
  const [notes, setNotes] = useState("")

  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (initialData) {
      setSymptoms(initialData.symptoms)
      setEnergy(initialData.energy)
      setFlow(initialData.flow)
      setNotes(initialData.notes ?? "")
    } else {
      // Reset form for new check-in
      setSymptoms(undefined)
      setEnergy(undefined)
      setFlow(undefined)
      setNotes("")
    }
  }, [initialData])

  const handleNoSymptoms = async () => {
    setIsSubmitting(true)
    try {
      await onSubmit({
        symptoms: [], // Explicit: user confirmed no symptoms
        energy, // Preserve other fields
        flow,
        notes: notes || undefined,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSave = async () => {
    setIsSubmitting(true)
    try {
      await onSubmit({
        symptoms, // Could be undefined (not assessed) or array
        energy,
        flow,
        notes: notes || undefined, // Convert empty string to undefined
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const hasSymptoms = symptoms !== undefined && symptoms.length > 0

  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <SymptomPicker
        selected={symptoms ?? []} // Show empty if undefined (not assessed yet)
        onChange={(newSymptoms) => setSymptoms(newSymptoms)}
      />
      <EnergyPicker value={energy} onChange={setEnergy} />
      <FlowPicker value={flow} onChange={setFlow} />
      {/* Optional notes */}
      <section className={styles.notesSection}>
        <label htmlFor="notes">
          Notes <span className={styles.optional}>(optional)</span>
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="How are you feeling today?"
          maxLength={500}
          rows={3}
          className={styles.textarea}
        />
        <span className={styles.charCount}>{notes.length}/500</span>
      </section>
      <div className={styles.actions}>
        {isEditing && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={styles.btnSecondary}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        {!hasSymptoms && (
          <button
            type="button"
            onClick={handleNoSymptoms}
            className={styles.btnSecondary}
            disabled={isSubmitting}
          >
            No symptoms
          </button>
        )}

        <button
          type="button"
          onClick={handleSave}
          className={styles.btnPrimary}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving..." : isEditing ? "Save" : "Save Check-in"}
        </button>
      </div>
    </form>
  )
}
