import { computed, Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import type { InseasonRollTopdownFilters } from '../../../domain/inseason-roll/otb-detail/types'
import { fetchInseasonRollTopdown } from '../../../infrastructure/inseason-roll/otb-detail/inseason-roll-topdown-gateway'

export function useInseasonRollTopdown(filters: Ref<InseasonRollTopdownFilters>) {
  const queryKey = computed(() => ['inseason-roll-topdown', filters.value])

  return useQuery({
    queryKey,
    queryFn: () => fetchInseasonRollTopdown(filters.value),
  })
}
