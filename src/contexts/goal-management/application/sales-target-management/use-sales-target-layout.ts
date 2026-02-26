import { computed, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchSalesTargetLayout } from '../../infrastructure/sales-target-management/sales-target-layout-gateway'

export function useSalesTargetLayout(pageCode: Ref<string>, enabled: Ref<boolean>) {
  const queryKey = computed(() => ['sales-target-layout', pageCode.value])

  return useQuery({
    queryKey,
    queryFn: () => fetchSalesTargetLayout(pageCode.value),
    enabled,
  })
}
