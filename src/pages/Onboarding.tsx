import { OnboardingFlow } from "@/features/onboarding"
import { useNavigate } from "react-router-dom"

const Onboarding = () => {
  const navigate = useNavigate()

  const handleComplete = () => {
    navigate("/", { replace: true })
  }
  return <OnboardingFlow onComplete={handleComplete} />
}

export default Onboarding
