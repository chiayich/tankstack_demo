import { computed, Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import type { InseasonRollCompareFilters } from '../../../domain/inseason-roll/goal-roll/types'
import { fetchInseasonRollCompare } from '../../../infrastructure/inseason-roll/goal-roll/inseason-roll-compare-gateway'

export function useInseasonRollCompare(filters: Ref<InseasonRollCompareFilters>) {
  const queryKey = computed(() => ['inseason-roll-compare', filters.value])

  return useQuery({
    queryKey,
    queryFn: () => fetchInseasonRollCompare(filters.value),
  })
}
