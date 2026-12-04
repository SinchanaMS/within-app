import { checkInsRepository } from "@/data/repositories/checkIns"
import { CheckInRecord } from "@/domain/checkin/types"
import { useLiveQuery } from "dexie-react-hooks"

interface UseCheckInHistoryResult {
    checkIns: CheckInRecord[] | undefined
    isLoading: boolean
    deleteCheckIn: (id: number) => Promise<void>
}

export function useCheckInHistory(limit: number = 30): UseCheckInHistoryResult {
    const checkIns = useLiveQuery(
        () => checkInsRepository.getRecent(limit),
        [limit]
    )

    const deleteCheckIn = async (id: number): Promise<void> => {
        await checkInsRepository.delete(id)
    }

    return {
        checkIns,
        isLoading: checkIns === undefined,
        deleteCheckIn,
    }
}