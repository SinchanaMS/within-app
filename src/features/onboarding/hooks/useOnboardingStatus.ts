import { periodsRepository } from "@/data/repositories/periods";
import { useLiveQuery } from "dexie-react-hooks";

interface OnboardingStatus {
    isLoading: boolean;
    needsOnboarding: boolean
}

export const useOnboardingStatus = (): OnboardingStatus => {
    const periods = useLiveQuery(() => periodsRepository.getAll())

    if (periods === undefined) {
        return { isLoading: true, needsOnboarding: false }
    }

    return {
        isLoading: false,
        needsOnboarding: periods.length === 0,
    }
}