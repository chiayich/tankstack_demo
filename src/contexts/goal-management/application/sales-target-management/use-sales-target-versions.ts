import { computed, Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import type { SalesTargetFilters } from '../../domain/sales-target-management/types'
import { fetchSalesTargetVersions } from '../../infrastructure/sales-target-management/sales-target-gateway'

export function useSalesTargetVersions(filters: Ref<SalesTargetFilters>) {
  const queryKey = computed(() => ['sales-target-versions', filters.value])

  return useQuery({
    queryKey,
    queryFn: () => fetchSalesTargetVersions(filters.value),
  })
}
