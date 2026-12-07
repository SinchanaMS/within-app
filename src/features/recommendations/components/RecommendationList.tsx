import { MatchedRecommendation } from "@/domain/recommendations/types"
import styles from "./RecommendationList.module.css"
import { RecommendationCard } from "./RecommendationCard"

interface RecommendationListProps {
  recommendations: MatchedRecommendation[]
  isLoading: boolean
  onDismiss: (id: string) => void
}

export const RecommendationList = ({
  recommendations,
  isLoading,
  onDismiss,
}: RecommendationListProps) => {
  if (isLoading) {
    return <p className={styles.status}>Loading recommendations...</p>
  }

  if (recommendations.length === 0) {
    return (
      <p className={styles.status}>
        No recommendations right now. Check back after logging a check-in.
      </p>
    )
  }

  return (
    <ul className={styles.list} role="list">
      {recommendations.map((rec) => (
        <li key={rec.definition.id}>
          <RecommendationCard recommendation={rec} onDismiss={onDismiss} />
        </li>
      ))}
    </ul>
  )
}
