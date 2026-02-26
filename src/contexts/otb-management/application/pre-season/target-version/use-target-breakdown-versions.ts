import { useQuery } from '@tanstack/vue-query'
import { fetchTargetBreakdownVersions } from '../../../infrastructure/pre-season/target-version/target-breakdown-gateway'

export function useTargetBreakdownVersions() {
  return useQuery({
    queryKey: ['target-breakdown-versions'],
    queryFn: fetchTargetBreakdownVersions,
  })
}
