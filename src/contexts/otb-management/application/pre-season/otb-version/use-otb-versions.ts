import { computed, Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import type { OtbVersionFilters } from '../../../domain/pre-season/otb-version/types'
import { fetchOtbVersions } from '../../../infrastructure/pre-season/otb-version/otb-version-gateway'

export function useOtbVersions(filters: Ref<OtbVersionFilters>) {
  const queryKey = computed(() => ['otb-versions', filters.value])

  return useQuery({
    queryKey,
    queryFn: () => fetchOtbVersions(filters.value),
  })
}
