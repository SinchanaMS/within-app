import { useCyclePosition } from "@/features/cycle/hooks/useCyclePosition"
import { useOnboardingStatus } from "@/features/onboarding"
import { getLocalToday } from "@/utils/dates"
import { Link, Navigate } from "react-router-dom"
import styles from "./Today.module.css"
import { useCheckIn } from "@/features/checkin/hooks/useCheckIn"
import { getSymptomById } from "@/domain/symptoms/catalog"
import {
  useRecommendations,
  RecommendationList,
} from "@/features/recommendations"

const Today = () => {
  const { isLoading: checkingOnboarding, needsOnboarding } =
    useOnboardingStatus()
  const today = getLocalToday()
  const {
    cycleDay,
    phase,
    confidence,
    isLoading: loadingCycle,
  } = useCyclePosition(today)
  const { todayCheckIn, isLoading: loadingCheckIn } = useCheckIn()
  const {
    recommendations,
    isLoading: loadingRecommendations,
    dismiss,
  } = useRecommendations()

  // Wait for all data to load
  if (
    checkingOnboarding ||
    loadingCycle ||
    loadingCheckIn ||
    loadingRecommendations
  ) {
    return null
  }

  if (needsOnboarding) {
    return <Navigate to="/onboarding" replace />
  }

  if (todayCheckIn === undefined) {
    return null
  }

  const hasCheckedIn = todayCheckIn !== null

  return (
    <main className={styles.page}>
      {/* Cycle info section */}
      <section className={styles.section}>
        <h1>Today</h1>
        {cycleDay && <p>Cycle day {cycleDay}</p>}
        {phase && <p>Phase: {phase}</p>}
        {confidence.predictionLabel && (
          <p className={styles.confidence}>{confidence.predictionLabel}</p>
        )}
        {confidence.uncertaintyReason && (
          <p className={styles.hint}>{confidence.uncertaintyReason}</p>
        )}
      </section>

      {/* Check-in section */}
      <section className={styles.section}>
        <h2>Check-in</h2>
        {hasCheckedIn ? (
          <div className={styles.checkInSummary}>
            <p className={styles.checkInStatus}>✓ Logged today</p>

            {todayCheckIn.symptoms && todayCheckIn.symptoms.length > 0 && (
              <p className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Symptoms:</span>{" "}
                {todayCheckIn.symptoms
                  .map((s) => getSymptomById(s.symptomId)?.label ?? s.symptomId)
                  .join(", ")}
              </p>
            )}

            {todayCheckIn.symptoms && todayCheckIn.symptoms.length === 0 && (
              <p className={styles.summaryItem}>No symptoms reported</p>
            )}

            {todayCheckIn.energy && (
              <p className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Energy:</span>{" "}
                {todayCheckIn.energy}/5
              </p>
            )}

            {todayCheckIn.flow && (
              <p className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Flow:</span>{" "}
                {todayCheckIn.flow}
              </p>
            )}

            <Link to="/checkin" className={styles.checkInLink}>
              Edit check-in
            </Link>
          </div>
        ) : (
          <div className={styles.checkInPrompt}>
            <p>How are you feeling today?</p>
            <Link to="/checkin" className={styles.checkInButton}>
              Log Check-in
            </Link>
          </div>
        )}
      </section>

      {/* Recommendations section */}
      <section className={styles.section}>
        <h2>For You Today</h2>
        <RecommendationList
          recommendations={recommendations}
          isLoading={false}
          onDismiss={dismiss}
        />
      </section>

      <section className={styles.actions}>
        <Link to="/periods" className={styles.actionLink}>
          Log Period
        </Link>
        <Link to="/checkin/history" className={styles.actionLink}>
          Check-in History
        </Link>
      </section>
    </main>
  )
}

export default Today
