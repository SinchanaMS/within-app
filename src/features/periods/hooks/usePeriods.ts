import { periodsRepository } from "@/data/repositories/periods";
import { Period, PeriodRecord } from "@/domain/cycle/types";
import { useLiveQuery } from "dexie-react-hooks";

interface UsePeriodsResult {
    periods: PeriodRecord[] | undefined
    isLoading: boolean
    createPeriod: (data: Period) => Promise<void>
    updatePeriod: (id: number, data: Period) => Promise<void>
    deletePeriod: (id: number) => Promise<void>
}

export const usePeriods = (): UsePeriodsResult => {
    const periods = useLiveQuery(() => periodsRepository.getAll())

    const createPeriod = async (data: Period): Promise<void> => {
        await periodsRepository.create(data)
    }

    const updatePeriod = async (id: number, data: Period): Promise<void> => {
        await periodsRepository.update(id, data)
    }

    const deletePeriod = async (id: number): Promise<void> => {
        await periodsRepository.delete(id)
    }


    return {
        periods,
        isLoading: periods === undefined,
        createPeriod,
        updatePeriod,
        deletePeriod
    }
}