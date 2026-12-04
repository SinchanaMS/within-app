import { checkInsRepository } from "@/data/repositories/checkIns";
import { CheckIn, CheckInRecord } from "@/domain/checkin/types";
import { getLocalToday } from "@/utils/dates";
import { useLiveQuery } from "dexie-react-hooks";

interface UseCheckInResult {
    // undefined = loading, null = no check-in exists for today
    todayCheckIn: CheckInRecord | null | undefined
    isLoading: boolean
    saveCheckIn: (data: Omit<CheckIn, 'date'>) => Promise<void>
}

export const useCheckIn = (): UseCheckInResult => {
    const today = getLocalToday()

    const todayCheckIn = useLiveQuery(async () => {
        const result = await checkInsRepository.getByDate(today)
        return result ?? null
    })

    const saveCheckIn = async (data: Omit<CheckIn, 'date'>): Promise<void> => {
        await checkInsRepository.save({
            date: today,
            ...data
        })
    }

    return {
        todayCheckIn,
        isLoading: todayCheckIn === undefined,
        saveCheckIn
    }
}