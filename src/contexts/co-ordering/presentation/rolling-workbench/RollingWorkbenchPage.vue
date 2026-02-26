<template>
  <section class="page" :style="schemaStyleVars">
    <header class="page-header">
      <h2>{{ pageTitle }}</h2>
    </header>

    <div v-if="isPageSchemaNotFound" class="state error">页面不存在（404）</div>
    <template v-else>
      <div class="filters">
        <div class="filters-label">筛选条件</div>
        <div class="filters-fields">
          <label v-for="field in renderedFilters" :key="field.key" class="field">
            <span>{{ field.title }}</span>
            <input
              v-if="field.controlType === 'input'"
              :value="getFilterValue(field.key)"
              :placeholder="field.placeholder || '请输入'"
              @input="setFilterValue(field, $event)"
            />
            <select
              v-else
              :multiple="field.controlType === 'multi_select'"
              :value="field.controlType === 'multi_select' ? getMultiFilterValue(field.key) : getFilterValue(field.key)"
              @change="setFilterValue(field, $event)"
            >
              <option v-if="field.controlType !== 'multi_select'" value="">请选择</option>
              <option v-for="item in getFieldOptions(field)" :key="String(item.value)" :value="String(item.value)">
                {{ item.label }}
              </option>
            </select>
          </label>
        </div>
      </div>

      <div class="cards">
        <div v-for="card in renderedCards" :key="card.key" class="card">
          <div class="card-title">{{ card.title }}</div>
          <div class="card-value">{{ formatMetric(card) }}</div>
        </div>
      </div>

      <div class="toolbar">
        <span class="toolbar-label">操作按钮</span>
        <button
          v-for="button in renderedButtons"
          :key="button.key"
          :class="['link-btn', button.buttonStyle]"
          type="button"
          :disabled="!isFiltersReady || isButtonDisabled(button)"
          @click="handleButton(button)"
        >
          {{ button.label }}
        </button>
      </div>

      <div v-if="actionMessage" class="action-message">{{ actionMessage }}</div>

      <div class="table-card">
        <div v-if="isPageSchemaLoading" class="state">布局加载中...</div>
        <div v-else-if="isPageSchemaError" class="state error">布局加载失败，请稍后再试</div>
        <div v-else-if="!isFiltersReady" class="state">请先完成必填筛选项</div>
        <div v-else-if="isLoading" class="state">数据加载中...</div>
        <div v-else-if="isError" class="state error">数据加载失败，请稍后再试</div>
        <table v-else class="table">
          <thead>
            <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
              <th
                v-for="header in headerGroup.headers"
                :key="header.id"
                :style="columnStyle(header.column.columnDef.meta?.width)"
              >
                <span v-if="!header.isPlaceholder">
                  <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in table.getRowModel().rows" :key="row.id">
              <td v-for="cell in row.getVisibleCells()" :key="cell.id">
                <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, h, reactive, ref, watch } from 'vue'
import { FlexRender, getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import type { ColumnDef } from '@tanstack/vue-table'
import type {
  PageSchemaButton,
  PageSchemaFilter,
  PageSchemaMetricCard,
  PageSchemaTableColumnNode,
  RollingWorkbenchFilters,
  RollingWorkbenchTableRow,
  SelectOption,
  TableChange,
  TableColumn,
  TablePrimitive,
} from '../../domain/rolling-workbench/types'
import { useRollingWorkbench, useRollingWorkbenchActions, useRollingWorkbenchPageSchema } from '../../application/rolling-workbench/use-rolling-workbench'
import { fetchSelectDataBySchemaFilter } from '../../infrastructure/rolling-workbench/rolling-workbench-gateway'
import {
  PAGE_CODE_ROLLING_WORKBENCH,
  isPageSchemaRequestErrorStatus,
  isSupportedLayoutPageCode,
} from '../../../../shared/infrastructure/page-schema/layout-gateway'

const props = withDefaults(
  defineProps<{
    pageCode?: string
  }>(),
  {
    pageCode: PAGE_CODE_ROLLING_WORKBENCH,
  }
)

const filters = reactive<RollingWorkbenchFilters>({})

const actionMessage = ref('')
const draftChanges = reactive<Record<string, TablePrimitive>>({})
const pendingButtonKey = ref('')
const filterOptionsMap = reactive<Record<string, SelectOption[]>>({})

const pageCode = computed(() => props.pageCode.trim())
const isSupportedPageCode = computed(() => isSupportedLayoutPageCode(pageCode.value))

const pageSchemaQuery = useRollingWorkbenchPageSchema(
  computed(() => pageCode.value),
  computed(() => isSupportedPageCode.value)
)
const renderedFilters = computed<PageSchemaFilter[]>(() => pageSchemaQuery.data.value?.filters ?? [])
const requiredFilterKeys = computed(() => {
  const tableRequired = pageSchemaQuery.data.value?.table?.requiredFilters ?? []
  if (tableRequired.length > 0) return tableRequired
  return renderedFilters.value.filter((field) => field.required).map((field) => field.key)
})
const isFiltersReady = computed(() =>
  requiredFilterKeys.value.every((schemaKey) => Boolean((filters[schemaKey] ?? '').trim()))
)
const tableEnabled = computed(() => Boolean(pageSchemaQuery.data.value) && isFiltersReady.value)

const tableQuery = useRollingWorkbench(
  computed(() => ({ ...filters })),
  computed(() => pageSchemaQuery.data.value),
  computed(() => tableEnabled.value)
)
const actions = useRollingWorkbenchActions(computed(() => ({ ...filters })))

const { data, isLoading, isError } = tableQuery

const isPageSchemaLoading = computed(() => pageSchemaQuery.isLoading.value)
const isPageSchemaNotFound = computed(
  () => !isSupportedPageCode.value || isPageSchemaRequestErrorStatus(pageSchemaQuery.error.value, 404)
)
const isPageSchemaError = computed(() => pageSchemaQuery.isError.value && !isPageSchemaNotFound.value)

const pageTitle = computed(() => pageSchemaQuery.data.value?.pageName || '滚动计算工作台')
const schemaStyleVars = computed(() => {
  const tokens = pageSchemaQuery.data.value?.styleTokens ?? []
  return tokens.reduce<Record<string, string>>((vars, token) => {
    vars[token.key] = token.value
    return vars
  }, {})
})

function splitFilterValues(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function readSelectedAsFilterString(input: unknown): string {
  if (Array.isArray(input)) {
    return input.map((item) => String(item)).join(',')
  }
  if (input === null || input === undefined) return ''
  return String(input)
}

function isSingleValueInOptions(value: string, options: Array<{ value: unknown }>) {
  if (!value) return false
  return options.some((option) => String(option.value) === value)
}

function isMultiValueInOptions(value: string, options: Array<{ value: unknown }>) {
  const values = splitFilterValues(value)
  if (values.length === 0) return false
  const optionValues = new Set(options.map((option) => String(option.value)))
  return values.every((item) => optionValues.has(item))
}

function getFieldOptions(field: PageSchemaFilter) {
  return filterOptionsMap[field.key] ?? field.options
}

function isFieldValueValid(field: PageSchemaFilter, value: string, options: SelectOption[]) {
  if (field.controlType === 'input') return field.required ? value.trim().length > 0 : true
  if (field.controlType === 'multi_select') return isMultiValueInOptions(value, options)
  return isSingleValueInOptions(value, options)
}

watch(
  renderedFilters,
  (schemaFilters) => {
    schemaFilters.forEach((schemaFilter) => {
      if (typeof filters[schemaFilter.key] !== 'string') {
        filters[schemaFilter.key] = ''
      }
      const selected = readSelectedAsFilterString(schemaFilter.selected)
      if (selected && !filters[schemaFilter.key]) {
        filters[schemaFilter.key] = selected
      }
    })
  },
  { immediate: true }
)

let filterOptionsRequestId = 0
const lastFilterOptionsFingerprint = ref('')
watch(
  () => {
    const schemaLoaded = Boolean(pageSchemaQuery.data.value)
    const layoutVersion = pageSchemaQuery.data.value?.layoutVersion ?? ''
    const normalizedFilters = Object.keys(filters)
      .sort()
      .reduce<Record<string, string>>((acc, key) => {
        acc[key] = filters[key] ?? ''
        return acc
      }, {})
    return JSON.stringify({ schemaLoaded, layoutVersion, normalizedFilters })
  },
  async () => {
    if (!pageSchemaQuery.data.value) return
    if (!isFiltersReady.value) return

    const fingerprint = JSON.stringify({
      layoutVersion: pageSchemaQuery.data.value.layoutVersion ?? '',
      filters: requiredFilterKeys.value.reduce<Record<string, string>>((acc, key) => {
        acc[key] = filters[key] ?? ''
        return acc
      }, {}),
    })
    if (fingerprint === lastFilterOptionsFingerprint.value) return
    lastFilterOptionsFingerprint.value = fingerprint

    const schemaFilters = renderedFilters.value
    if (schemaFilters.length === 0) return
    const requestId = ++filterOptionsRequestId
    const currentFilters = { ...filters }

    try {
      for (const schemaFilter of schemaFilters) {
        if (schemaFilter.controlType === 'input') {
          continue
        }

        const selectData = await fetchSelectDataBySchemaFilter(schemaFilter, currentFilters)
        if (requestId !== filterOptionsRequestId) return
        const nextOptions = selectData.options
        filterOptionsMap[schemaFilter.key] = nextOptions

        const currentValue = filters[schemaFilter.key] ?? ''
        if (!isFieldValueValid(schemaFilter, currentValue, nextOptions)) {
          const selected = readSelectedAsFilterString(selectData.selected ?? schemaFilter.selected)
          const fallback = selected || String(nextOptions[0]?.value ?? '')
          filters[schemaFilter.key] = fallback
          currentFilters[schemaFilter.key] = fallback
        } else {
          currentFilters[schemaFilter.key] = currentValue
        }
      }
    } catch {
      lastFilterOptionsFingerprint.value = ''
    }
  },
  { immediate: true }
)

watch(
  () => JSON.stringify(filters),
  () => {
    Object.keys(draftChanges).forEach((key) => {
      delete draftChanges[key]
    })
  }
)

const hasPendingChanges = computed(() => Object.keys(draftChanges).length > 0)

function getFilterValue(schemaKey: string): string {
  return filters[schemaKey] ?? ''
}

function getMultiFilterValue(schemaKey: string): string[] {
  return splitFilterValues(getFilterValue(schemaKey))
}

function setFilterValue(field: PageSchemaFilter, event: Event) {
  if (field.controlType === 'multi_select') {
    const target = event.target as HTMLSelectElement
    filters[field.key] = Array.from(target.selectedOptions).map((option) => option.value).join(',')
  } else {
    filters[field.key] = (event.target as HTMLSelectElement | HTMLInputElement).value
  }

  if (field.reloadOnChange) {
    void pageSchemaQuery.refetch()
  }
}

const renderedButtons = computed<PageSchemaButton[]>(() => pageSchemaQuery.data.value?.buttons ?? [])
const renderedCards = computed<PageSchemaMetricCard[]>(() => pageSchemaQuery.data.value?.metricCards ?? [])
const summary = computed<Record<string, number>>(() => (data.value?.summary ?? {}) as unknown as Record<string, number>)

function formatMetric(card: PageSchemaMetricCard) {
  const value = Number(summary.value[toCamelCase(card.sourceField)] ?? 0)
  if (card.valueType === 'percent') {
    const precision = typeof card.precision === 'number' ? Math.max(1, card.precision - 2) : 1
    return `${(value * 100).toFixed(precision)}%`
  }
  const precision = typeof card.precision === 'number' ? Math.max(0, card.precision) : 2
  return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: precision }).format(value)
}

function toCamelCase(input: string) {
  if (!input.includes('_')) return input
  return input.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
}

const tableRows = computed(() => data.value?.rows ?? [])
const tableColumns = computed<TableColumn[]>(() => pageSchemaQuery.data.value?.table?.columns ?? [])
const tableColumnTree = computed<PageSchemaTableColumnNode[]>(() => pageSchemaQuery.data.value?.table?.columnTree ?? [])
const tableColumnMap = computed(() => new Map(tableColumns.value.map((column) => [column.key, column])))

function buildChangeKey(rowKey: number, field: string) {
  return `${rowKey}::${field}`
}

function parseInputValue(raw: string, currentValue: TablePrimitive): TablePrimitive {
  if (raw === '') return null
  if (typeof currentValue === 'number') {
    const parsed = Number(raw)
    return Number.isNaN(parsed) ? null : parsed
  }
  if (typeof currentValue === 'boolean') return raw === 'true'
  return raw
}

function displayCellValue(row: RollingWorkbenchTableRow, field: string): TablePrimitive {
  const key = buildChangeKey(row.rowKey, field)
  if (key in draftChanges) return draftChanges[key]
  return row.data[field] ?? null
}

function isEditableCell(row: RollingWorkbenchTableRow, column: TableColumn) {
  const override = row.config.cellEditability[column.key]
  if (override === 'editable') return true
  if (override === 'readonly') return false
  if (column.editable) return true
  return false
}

function toTableColumnFromNode(node: PageSchemaTableColumnNode): TableColumn | null {
  if (!node.dataType) return null
  return {
    key: node.key,
    title: node.title,
    dataType: node.dataType,
    width: node.width,
    sortable: node.sortable,
    filterable: node.filterable,
    editable: node.editable,
    hidden: node.hidden,
    fixed: node.fixed,
  }
}

function buildLeafColumnDef(column: TableColumn): ColumnDef<RollingWorkbenchTableRow, unknown> {
  return {
    id: column.key,
    header: column.title,
    meta: {
      width: column.width,
    },
    cell: ({ row }) => {
      const value = displayCellValue(row.original, column.key)
      if (!isEditableCell(row.original, column)) return value == null ? '' : String(value)

      return h('input', {
        class: 'cell-input',
        value: value == null ? '' : String(value),
        onInput: (event: Event) => {
          const raw = (event.target as HTMLInputElement).value
          const origin = row.original.data[column.key] ?? null
          const next = parseInputValue(raw, origin)
          const key = buildChangeKey(row.original.rowKey, column.key)
          if (next === origin || (next === null && origin === null)) {
            delete draftChanges[key]
          } else {
            draftChanges[key] = next
          }
        },
      })
    },
  }
}

function buildColumnDefsFromTree(nodes: PageSchemaTableColumnNode[]): ColumnDef<RollingWorkbenchTableRow, unknown>[] {
  const defs: ColumnDef<RollingWorkbenchTableRow, unknown>[] = []

  nodes.forEach((node) => {
    if (node.hidden) return
    if (node.children.length > 0) {
      const children = buildColumnDefsFromTree(node.children)
      if (children.length === 0) return
      defs.push({
        id: node.key,
        header: node.title,
        columns: children,
      })
      return
    }

    const fromMap = tableColumnMap.value.get(node.key)
    const column = fromMap ?? toTableColumnFromNode(node)
    if (!column) return
    defs.push(buildLeafColumnDef(column))
  })

  return defs
}

const columns = computed<ColumnDef<RollingWorkbenchTableRow, unknown>[]>(() => {
  if (tableColumnTree.value.length > 0) {
    const treeDefs = buildColumnDefsFromTree(tableColumnTree.value)
    if (treeDefs.length > 0) return treeDefs
  }
  return tableColumns.value.map(buildLeafColumnDef)
})

function columnStyle(width: number | null | undefined) {
  if (!width) return undefined
  return {
    width: `${width}px`,
    minWidth: `${width}px`,
  }
}

const table = useVueTable({
  get data() {
    return tableRows.value
  },
  get columns() {
    return columns.value
  },
  getRowId: (row) => String(row.rowKey),
  getCoreRowModel: getCoreRowModel(),
})

function buildChangesPayload(): TableChange[] {
  return Object.entries(draftChanges).map(([key, value]) => {
    const [rowKeyRaw, field] = key.split('::')
    return {
      rowKey: Number(rowKeyRaw),
      field,
      value,
    }
  })
}

function isSaveAction(button: PageSchemaButton) {
  const tableSaveEndpoint = pageSchemaQuery.data.value?.table?.saveEndpoint
  if (!button.endpoint || !tableSaveEndpoint) return false
  return normalizeEndpointPath(button.endpoint) === normalizeEndpointPath(tableSaveEndpoint)
}

function normalizeEndpointPath(endpoint: string) {
  try {
    return new URL(endpoint, window.location.origin).pathname
  } catch {
    return endpoint
  }
}

function isButtonDisabled(button: PageSchemaButton) {
  if (isSaveAction(button) && !hasPendingChanges.value) return true
  return pendingButtonKey.value === button.key
}

async function handleButton(button: PageSchemaButton) {
  const key = button.key
  try {
    if (button.needConfirm) {
      const confirmed = window.confirm(button.confirmText || `确认执行「${button.label}」吗？`)
      if (!confirmed) return
    }
    pendingButtonKey.value = key
    const changes = isSaveAction(button) ? buildChangesPayload() : []
    if (isSaveAction(button) && changes.length === 0) return

    const result = await actions.buttonMutation.mutateAsync({ button, changes })
    actionMessage.value = result.pushBatchNo ? `${result.message}（批次号：${result.pushBatchNo}）` : `${result.message}${result.fileName ? `：${result.fileName}` : ''}`

    if (isSaveAction(button)) {
      Object.keys(draftChanges).forEach((draftKey) => {
        delete draftChanges[draftKey]
      })
    }

    if (result.downloadUrl) {
      window.open(result.downloadUrl, '_blank')
    }
  } catch (error) {
    actionMessage.value = error instanceof Error ? error.message : '操作失败'
  } finally {
    pendingButtonKey.value = ''
  }
}

watch(isError, (value) => {
  if (value) {
    actionMessage.value = '查询失败，请检查筛选条件或后端服务状态'
  }
})

watch(isPageSchemaError, (value) => {
  if (value) {
    actionMessage.value = '页面布局加载失败，请检查 page schema 配置'
  }
})
</script>

<style scoped>
.page {
  --line-main: #cfd9eb;
  --text-main: #14213f;
  --text-subtle: #4f5f84;
  --table-header-bg: #3f6ec6;
  --table-header-color: #1f2f48;

  padding: 24px 28px 32px;
  color: var(--text-main);
  background: linear-gradient(180deg, #fbfcff 0%, #f3f7ff 100%);
  min-height: 100%;
  font-family: var(--font-family, inherit);
}

.page-header h2 {
  margin: 0 0 14px;
  font-size: 22px;
}

.filters {
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 14px;
  margin-bottom: 14px;
  align-items: center;
  border: 1px solid var(--line-main);
  border-left: 4px solid #003da5;
  border-radius: 10px;
  background: #fff;
  padding: 14px 16px;
}

.filters-label {
  font-weight: 600;
  color: var(--text-subtle);
}

.filters-fields {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 18px;
}

.field {
  display: grid;
  gap: 5px;
  font-weight: 600;
  min-width: 200px;
  color: var(--text-subtle);
}

.field select,
.field input {
  padding: 8px 10px;
  border: 1px solid var(--line-main);
  border-radius: 6px;
}

.field select[multiple] {
  min-height: 88px;
  padding: 6px 8px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 12px;
  flex-wrap: wrap;
}

.toolbar-label {
  font-weight: 600;
  color: var(--text-subtle);
}

.link-btn {
  border: 1px solid var(--line-main);
  background: #fff;
  color: #123c8a;
  font-weight: 600;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}

.link-btn.primary {
  color: #fff;
  border-color: #1c5bd6;
  background: #1c5bd6;
}

.link-btn.secondary {
  color: #123c8a;
  border-color: #92a7cf;
  background: #fff;
}

.link-btn.danger {
  color: #fff;
  border-color: #c43a4b;
  background: #c43a4b;
}

.link-btn.ghost {
  color: #123c8a;
  border-color: transparent;
  background: transparent;
}

.link-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.action-message {
  color: #0e6b31;
  font-size: 13px;
  margin: 6px 0 10px;
}

.cards {
  display: flex;
  gap: 12px;
  margin-bottom: 18px;
  flex-wrap: nowrap;
  overflow-x: auto;
}

.card {
  flex: 0 0 260px;
  border: 1px solid #d3d8e6;
  background: #fff4e8;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
}

.card-title {
  font-weight: 700;
  margin-bottom: 6px;
}

.card-value {
  font-size: 20px;
  font-weight: 700;
}

.table-card {
  border: 1px solid #c9d2e3;
  border-radius: 10px;
  padding: 12px;
  background: #f9fbff;
  overflow: auto;
}

.table {
  width: max-content;
  min-width: 100%;
  border-collapse: collapse;
  background: #fff;
  font-size: 12px;
}

.table th,
.table td {
  border: 1px solid #1b1b1b;
  padding: 6px 8px;
  text-align: center;
  white-space: nowrap;
}

.table th {
  background: var(--table-header-bg);
  color: var(--table-header-color);
  font-weight: 700;
}

.cell-input {
  width: 100%;
  min-width: 56px;
  box-sizing: border-box;
  border: 1px solid #d0d4e0;
  border-radius: 4px;
  padding: 2px 4px;
  font-size: 12px;
}

.state {
  padding: 20px 12px;
  text-align: center;
  font-weight: 600;
}

.state.error {
  color: #c03030;
}
</style>
