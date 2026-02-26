import { computed, Ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { PageSchemaButton, RollingWorkbenchFilters, RollingWorkbenchPageSchema, TableChange } from '../../domain/rolling-workbench/types'
import {
  executeRollingWorkbenchButton,
  fetchRollingWorkbenchPageSchema,
  fetchRollingWorkbench,
} from '../../infrastructure/rolling-workbench/rolling-workbench-gateway'

export function useRollingWorkbenchPageSchema(pageCode: Ref<string>, enabled: Ref<boolean>) {
  const queryKey = computed(() => ['rolling-workbench-page-schema', pageCode.value])

  return useQuery({
    queryKey,
    queryFn: () => fetchRollingWorkbenchPageSchema(pageCode.value),
    enabled,
  })
}

export function useRollingWorkbench(
  filters: Ref<RollingWorkbenchFilters>,
  pageSchema: Ref<RollingWorkbenchPageSchema | undefined>,
  enabled: Ref<boolean>
) {
  const queryKey = computed(() => [
    'rolling-workbench',
    filters.value,
    pageSchema.value?.layoutVersion,
    pageSchema.value?.loadStages.map((stage) => `${stage.key}:${stage.endpoint ?? ''}`).join(','),
    pageSchema.value?.table?.schemaEndpoint,
    pageSchema.value?.table?.queryEndpoint,
    pageSchema.value?.metricCards.map((metric) => metric.sourceEndpoint).filter(Boolean).join(','),
  ])
  return useQuery({
    queryKey,
    queryFn: () => fetchRollingWorkbench(filters.value, pageSchema.value),
    enabled,
  })
}

export function useRollingWorkbenchActions(filters: Ref<RollingWorkbenchFilters>) {
  const queryClient = useQueryClient()

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['rolling-workbench'] }),
      queryClient.invalidateQueries({ queryKey: ['rolling-workbench-page-schema'] }),
    ])
  }

  const buttonMutation = useMutation({
    mutationFn: ({ button, changes }: { button: PageSchemaButton; changes?: TableChange[] }) =>
      executeRollingWorkbenchButton(filters.value, button, changes ?? []),
    onSuccess: async (_result, variables) => {
      const shouldRefresh =
        !variables.button.refreshTargets || variables.button.refreshTargets.some((target) => target === 'table' || target === 'metrics')
      if (shouldRefresh) {
        await refresh()
      }
    },
  })

  return {
    buttonMutation,
  }
}
