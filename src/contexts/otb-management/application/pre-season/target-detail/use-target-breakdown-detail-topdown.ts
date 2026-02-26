import { computed, Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import type { TargetBreakdownDetailFilters } from '../../../domain/pre-season/target-detail/types'
import { fetchTargetBreakdownDetailTopdown } from '../../../infrastructure/pre-season/target-detail/target-breakdown-detail-gateway'

export function useTargetBreakdownDetailTopdown(filters: Ref<TargetBreakdownDetailFilters>) {
  const queryKey = computed(() => ['target-breakdown-detail-topdown', filters.value])
  const enabled = computed(() => Boolean(filters.value.targetVersion))

  return useQuery({
    queryKey,
    queryFn: () => fetchTargetBreakdownDetailTopdown(filters.value),
    enabled,
  })
}
