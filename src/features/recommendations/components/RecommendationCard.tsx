import { MatchedRecommendation } from "@/domain/recommendations/types"
import React, { useState } from "react"
import styles from "./RecommendationCard.module.css"

interface RecommendationCardProps {
  recommendation: MatchedRecommendation
  onDismiss: (id: string) => void
}

const CATEGORY_LABELS: Record<string, string> = {
  nutrition: "Nutrition",
  activity: "Activity",
  mental: "Mental",
  rest: "Rest",
  planning: "Planning",
}

export const RecommendationCard = ({
  recommendation,
  onDismiss,
}: RecommendationCardProps) => {
  const [showExplanation, setShowExplanation] = useState(false)
  const { definition, explanation } = recommendation

  const handleDismiss = () => {
    onDismiss(definition.id)
  }

  const toggleExplanation = () => {
    setShowExplanation((prev) => !prev)
  }

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <span className={styles.category}>
          {CATEGORY_LABELS[definition.category]}
        </span>
        <button
          type="button"
          className={styles.dismissButton}
          onClick={handleDismiss}
          aria-label={`Dismiss ${definition.title}`}
        >
          Dismiss
        </button>
      </header>

      <h3 className={styles.title}>{definition.title}</h3>
      <p className={styles.suggestion}>{definition.suggestion}</p>

      <button
        type="button"
        className={styles.whyButton}
        onClick={toggleExplanation}
        aria-expanded={showExplanation}
      >
        {showExplanation ? "Hide why" : "Why this?"}
      </button>

      {showExplanation && <p className={styles.explanation}>{explanation}</p>}
    </article>
  )
}
