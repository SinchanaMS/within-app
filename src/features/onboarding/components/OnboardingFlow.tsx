import { useOnboarding } from '../hooks/useOnboarding'
import StepCycleInfo from './StepCycleInfo'
import StepLastPeriod from './StepLastPeriod'
import styles from './OnboardingFlow.module.css'

interface OnboardingFlowProps {
    onComplete: () => void
}

export const OnboardingFlow = ({onComplete}: OnboardingFlowProps) => {
    const {data, updateData, step,totalSteps, nextStep, prevStep, submit, isSubmitting, error, canProceedStep1} = useOnboarding()

    const handleSubmit = async() => {
        const success = await submit()
        if (success){
            onComplete()
        }
    }

    return (
        <main className={styles.container}>
            <p className={styles.progress}>
                Step {step} of {totalSteps}
            </p>

            {error && <p role='alert' className={styles.error}>{error}</p>}

            {step === 1 && (
                <StepLastPeriod
                    startDate={data.lastPeriodStart}
                    endDate = {data.lastPeriodEnd}
                    onStartDateChange={(v) => updateData({lastPeriodStart: v})}
                    onEndDateChange={(v) => updateData({lastPeriodEnd: v})}
                    onNext={nextStep}
                    canProceed={canProceedStep1}
                />
            )}

            {step === 2 && (
                <StepCycleInfo 
                    cycleLength = {data.cycleLength}
                    periodDuration = {data.periodDuration}
                    isIrregular={data.isIrregular}
                    onCycleLengthChange={(v) => updateData({cycleLength: v})}
                    onPeriodDurationChange={(v) => updateData({periodDuration: v})}
                    onIrregularChange={(v) => updateData({isIrregular: v})}
                    onBack={prevStep}
                    onSubmit={handleSubmit}
                    isSubmitting={isSubmitting}
                />
            )}
        </main>
    )
}

