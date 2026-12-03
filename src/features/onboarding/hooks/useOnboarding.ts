import { cycleSettingsRepository } from "@/data/repositories/cycleSettings"
import { periodsRepository } from "@/data/repositories/periods"
import { useState } from "react"

interface OnboardingData {
    lastPeriodStart: string
    lastPeriodEnd: string
    cycleLength: number | null
    periodDuration: number | null
    isIrregular: boolean
}

const initialData: OnboardingData = {
    lastPeriodStart: '',
    lastPeriodEnd: '',
    cycleLength: null,
    periodDuration: null,
    isIrregular: false

}

export const useOnboarding = () => {
    const [data, setData] = useState<OnboardingData>(initialData)
    const [step, setStep] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const totalSteps = 2

    const updateData = (updates: Partial<OnboardingData>) => {
        setData((prev) => ({ ...prev, ...updates }))
    }

    const nextStep = () => {
        if (step < totalSteps) setStep(step + 1)
    }

    const prevStep = () => {
        if (step > 1) setStep(step - 1)
    }

    const submit = async (): Promise<boolean> => {
        setIsSubmitting(true)
        setError(null)

        try {
            // 1. Create period record
            await periodsRepository.create({
                startDate: data.lastPeriodStart,
                endDate: data.lastPeriodEnd
            })

            // 2. Save cycle settings
            await cycleSettingsRepository.save({
                providedCycleLength: data.cycleLength ?? undefined,
                providedPeriodDuration: data.periodDuration ?? undefined,
                userReportedIrregular: data.isIrregular
            })

            return true
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to save')
            return false
        } finally {
            setIsSubmitting(false)
        }
    }


    const canProceedStep1 = data.lastPeriodStart !== ''

    return {
        data,
        updateData,
        step,
        totalSteps,
        nextStep,
        prevStep,
        submit,
        isSubmitting,
        error,
        canProceedStep1
    }
}