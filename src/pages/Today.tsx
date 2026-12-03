import { useCyclePosition } from "@/features/cycle/hooks/useCyclePosition"
import { useOnboardingStatus } from "@/features/onboarding"
import { getLocalToday } from "@/utils/dates"
import { Link, Navigate } from "react-router-dom"
import styles from "./Today.module.css"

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

  if (checkingOnboarding) {
    return null
  }

  if (needsOnboarding) {
    return <Navigate to="/onboarding" replace />
  }

  if (loadingCycle) {
    return null
  }

  return (
    <main className={styles.page}>
      <h1>Today</h1>
      {cycleDay && <p>Cycle day {cycleDay}</p>}
      {phase && <p>Phase: {phase}</p>}
      {confidence.predictionLabel && (
        <p className={styles.confidence}>{confidence.predictionLabel}</p>
      )}
      {confidence.uncertaintyReason && (
        <p className={styles.hint}>{confidence.uncertaintyReason}</p>
      )}
      <Link to="/periods" className={styles.logPeriodLink}>
        Log Period
      </Link>
    </main>
  )
}

export default Today
