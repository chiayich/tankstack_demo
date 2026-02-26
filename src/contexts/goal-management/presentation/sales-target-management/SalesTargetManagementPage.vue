<template>
  <section class="page">
    <header class="page-header">
      <h2>{{ pageTitle }}</h2>
      <div class="layout-version" v-if="layoutVersion">布局版本：{{ layoutVersion }}</div>
    </header>

    <div v-if="isLayoutNotFound" class="state error">页面不存在（404）</div>
    <div v-else-if="isLayoutLoading" class="state">页面布局加载中...</div>
    <div v-else-if="isLayoutError" class="state error">页面布局加载失败，请稍后重试</div>
    <template v-else>
      <section v-if="filterNodes.length > 0" class="panel filters-panel">
        <div class="panel-title">{{ filtersRegionTitle }}</div>
        <div class="filters-grid">
          <label v-for="node in filterNodes" :key="node.key" class="field">
            <span>{{ node.title }}</span>
            <input
              v-if="filterControlType(node) === 'input'"
              :value="filterValues[node.key] ?? ''"
              :placeholder="filterPlaceholder(node)"
              @input="setFilterValue(node, $event)"
            />
            <details v-else-if="filterControlType(node) === 'multi_select'" class="multi-select" :id="dropdownId(node.key)">
              <summary class="multi-select-summary">{{ multiSelectSummary(node) }}</summary>
              <div class="multi-select-menu">
                <input
                  v-if="isFilterSearchEnabled(node)"
                  :value="searchKeywords[node.key] ?? ''"
                  class="dropdown-search"
                  type="text"
                  placeholder="输入关键字筛选"
                  @input="setSearchKeyword(node, $event)"
                  @click.stop
                />
                <label
                  v-for="option in getFilteredOptions(node)"
                  :key="`${node.key}-${String(option.value)}`"
                  class="multi-select-option"
                >
                  <input
                    type="checkbox"
                    :checked="isMultiOptionSelected(node.key, option.value)"
                    @change="toggleMultiOption(node, option.value, $event)"
                  />
                  <span>{{ option.label }}</span>
                </label>
              </div>
            </details>
            <details v-else class="single-select" :id="dropdownId(node.key)">
              <summary class="single-select-summary">{{ singleSelectSummary(node) }}</summary>
              <div class="single-select-menu">
                <input
                  v-if="isFilterSearchEnabled(node)"
                  :value="searchKeywords[node.key] ?? ''"
                  class="dropdown-search"
                  type="text"
                  placeholder="输入关键字筛选"
                  @input="setSearchKeyword(node, $event)"
                  @click.stop
                />
                <button
                  type="button"
                  class="single-select-option"
                  :class="{ selected: !String(filterValues[node.key] ?? '').trim() }"
                  @click="selectSingleOption(node, '', $event)"
                >
                  请选择
                </button>
                <button
                  v-for="option in getFilteredOptions(node)"
                  :key="`${node.key}-${String(option.value)}`"
                  type="button"
                  class="single-select-option"
                  :class="{ selected: isSingleOptionSelected(node.key, option.value) }"
                  @click="selectSingleOption(node, option.value, $event)"
                >
                  {{ option.label }}
                </button>
              </div>
            </details>
          </label>
        </div>
      </section>

      <section v-if="actionNodes.length > 0" class="toolbar">
        <span class="toolbar-label">操作区：</span>
        <button
          v-for="node in actionNodes"
          :key="node.key"
          class="link-btn"
          :class="actionButtonClass(node)"
          type="button"
          :disabled="isActionDisabled(node)"
          @click="handleAction(node)"
        >
          {{ node.title }}
        </button>
      </section>

      <section class="table-card">
        <div v-if="!tableNode" class="state">未配置表格节点</div>
        <div v-else-if="isSchemaLoading || isTableLoading" class="state">加载中...</div>
        <div v-else-if="schemaErrorMessage" class="state error">{{ schemaErrorMessage }}</div>
        <div v-else-if="tableErrorMessage" class="state error">{{ tableErrorMessage }}</div>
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
          <tbody v-if="table.getRowModel().rows.length > 0">
            <tr v-for="row in table.getRowModel().rows" :key="row.id">
              <td v-for="cell in row.getVisibleCells()" :key="cell.id">
                <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr>
              <td :colspan="columns.length" class="empty-state">暂无符合条件的数据</td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>

    <div v-if="isCreateDialogOpen" class="modal-backdrop" @click="closeCreateDialog">
      <div class="modal" @click.stop>
        <div class="modal-title">{{ createActionNode?.title || '创建销售滚动版本' }}</div>
        <div v-if="createDialogFields.length > 0" class="create-form-grid">
          <label v-for="field in createDialogFields" :key="field.key" class="create-field">
            <span>{{ field.label }}<template v-if="field.required"> *</template></span>
            <input
              v-if="field.controlType === 'input' || field.controlType === 'number'"
              :type="field.controlType === 'number' ? 'number' : 'text'"
              :value="getCreateFieldValue(field.key)"
              :placeholder="createDialogFieldPlaceholder(field)"
              :disabled="field.disabled"
              @input="setCreateFieldValue(field, $event)"
            />
            <select
              v-else
              :multiple="field.controlType === 'multi_select'"
              :value="field.controlType === 'multi_select' ? getCreateFieldMultiValues(field.key) : getCreateFieldValue(field.key)"
              :disabled="field.disabled"
              @change="setCreateFieldValue(field, $event)"
            >
              <option v-if="field.controlType !== 'multi_select'" value="">{{ createDialogFieldPlaceholder(field) }}</option>
              <option v-for="option in getCreateFieldOptions(field)" :key="`${field.key}-${String(option.value)}`" :value="String(option.value)">
                {{ option.label }}
              </option>
            </select>
          </label>
        </div>
        <div v-else class="state">创建表单字段未配置</div>
        <div class="modal-actions">
          <button class="ghost-btn" type="button" @click="closeCreateDialog">取消</button>
          <button class="primary-btn" type="button" :disabled="isSubmittingCreate" @click="submitCreateDialog">
            {{ isSubmittingCreate ? '创建中...' : '创建' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="isUploadDialogOpen" class="modal-backdrop" @click="closeUploadDialog">
      <div class="modal" @click.stop>
        <div class="modal-title">{{ uploadDialogTitle }}</div>
        <label class="upload-field">
          <span>上传文件</span>
          <input type="file" :accept="uploadAccept" @change="handleUploadFileChange" />
        </label>
        <div class="upload-file-name">{{ uploadFileName }}</div>
        <div class="modal-actions">
          <button class="ghost-btn" type="button" @click="closeUploadDialog">取消</button>
          <button class="primary-btn" type="button" :disabled="!uploadFile || isUploadingAction" @click="submitUploadDialog">
            {{ isUploadingAction ? '上传中...' : '上传并执行' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="promptDialog.visible" class="modal-backdrop" @click="handlePromptCancel">
      <div class="modal prompt-card" :class="`prompt-${promptDialog.type}`" @click.stop>
        <div class="prompt-title">{{ promptDialog.title }}</div>
        <div class="prompt-message">{{ promptDialog.message }}</div>
        <div class="modal-actions">
          <button
            v-if="promptDialog.mode === 'confirm'"
            class="ghost-btn"
            type="button"
            @click="handlePromptCancel"
          >
            {{ promptDialog.cancelText }}
          </button>
          <button class="primary-btn" type="button" @click="handlePromptConfirm">
            {{ promptDialog.confirmText }}
          </button>
        </div>
      </div>
    </div>

  </section>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, reactive, ref, watch } from 'vue'
import { useMutation, useQuery } from '@tanstack/vue-query'
import { FlexRender, createColumnHelper, getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import type { ColumnDef } from '@tanstack/vue-table'
import { useSalesTargetLayout } from '../../application/sales-target-management/use-sales-target-layout'
import {
  executeRuntimeAction,
  fetchRuntimeFilterOptions,
  fetchRuntimeTableData,
  fetchRuntimeTableSchema,
  type RuntimeCellPrimitive,
  type RuntimeSelectOption,
  type RuntimeTableColumn,
  type RuntimeTableRow,
} from '../../infrastructure/sales-target-management/runtime-gateway'
import {
  PAGE_CODE_SALES_ROLLING_VERSION,
  PAGE_CODE_SALES_TARGET_MANAGEMENT,
  isPageSchemaRequestErrorStatus,
  isSupportedLayoutPageCode,
} from '../../../../shared/infrastructure/page-schema/layout-gateway'

interface LayoutApiConfig {
  endpoint?: string
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  payload_mode?: 'none' | 'body_filters' | 'query_from_filters' | string
  required_filters?: string[]
}

interface LayoutFilterBehavior {
  control_type?: 'select' | 'multi_select' | 'input'
  required?: boolean
  selected?: unknown
  options?: RuntimeSelectOption[]
  placeholder?: string | null
  relation?: {
    reload_on_change?: boolean
    depends_on?: string[]
  }
}

interface LayoutActionBehavior {
  action_type?: 'api' | 'download'
  button_style?: 'primary' | 'secondary' | 'danger' | 'ghost'
  need_confirm?: boolean
  confirm_text?: string | null
  success_toast?: string | null
  refresh_targets?: string[]
  context_bindings?: {
    filters?: boolean
    selected_rows?: boolean
  }
  post_action?: {
    interaction?: {
      type?: string
      accept?: string | string[]
    }
    request?: {
      content_type?: string
      form_fields?: Record<string, string | undefined>
      file_field?: string
      file_key?: string
    }
    context_bindings?: {
      filters?: boolean
      selected_rows?: boolean
    }
  }
}

type CreateDialogControlType = 'input' | 'number' | 'select' | 'multi_select'

interface CreateDialogFieldDefinition {
  key: string
  label: string
  controlType: CreateDialogControlType
  required: boolean
  placeholder: string
  disabled: boolean
  defaultValue?: unknown
  options: RuntimeSelectOption[]
  api?: LayoutApiConfig
  relation?: {
    depends_on?: string[]
    reload_on_change?: boolean
  }
}

interface LayoutRowActionContextBindings {
  path_params?: Record<string, string>
  query?: Record<string, string>
}

interface LayoutRowAction {
  key?: string
  title?: string
  label?: string
  column_key?: string
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  endpoint_template?: string
  need_confirm?: boolean
  confirm_text?: string | null
  success_toast?: string | null
  refresh_targets?: string[]
  display_order?: number
  context_bindings?: LayoutRowActionContextBindings
}

interface LayoutTableBehavior {
  schema_api?: LayoutApiConfig
  query_api?: LayoutApiConfig
  row_key_field?: string
  required_filters?: string[]
  row_actions?: LayoutRowAction[]
  table_contract?: {
    schema_version?: string
    columns?: Array<{
      key: string
      title: string
      data_type?: 'string' | 'number' | 'boolean'
      width?: number | null
      sortable?: boolean
      filterable?: boolean
      editable?: boolean
      hidden?: boolean
      fixed?: 'left' | 'right' | null
    }>
  }
}

interface LayoutNode {
  key: string
  title: string
  node_type: string
  visible?: boolean
  display_order?: number
  api?: LayoutApiConfig | null
  behavior?: LayoutFilterBehavior | LayoutActionBehavior | LayoutTableBehavior | Record<string, unknown> | null
  children?: unknown[]
}

interface TableViewRow {
  rowKey: string | number
  data: Record<string, RuntimeCellPrimitive>
  raw: Record<string, unknown>
}

type PromptDialogMode = 'alert' | 'confirm'
type PromptDialogType = 'default' | 'success' | 'warning' | 'error' | 'info'

interface PromptDialogState {
  visible: boolean
  mode: PromptDialogMode
  type: PromptDialogType
  title: string
  message: string
  confirmText: string
  cancelText: string
}

const props = withDefaults(
  defineProps<{
    pageCode?: string
    enableSalesRollingVersionCreateDialog?: boolean
  }>(),
  {
    pageCode: PAGE_CODE_SALES_TARGET_MANAGEMENT,
    enableSalesRollingVersionCreateDialog: false,
  }
)

const pageCode = computed(() => props.pageCode.trim())
const isSupportedPageCode = computed(() => isSupportedLayoutPageCode(pageCode.value))
const isSalesRollingVersionPage = computed(
  () => props.enableSalesRollingVersionCreateDialog && normalizeToken(pageCode.value) === normalizeToken(PAGE_CODE_SALES_ROLLING_VERSION)
)

const layoutQuery = useSalesTargetLayout(
  computed(() => pageCode.value),
  computed(() => isSupportedPageCode.value)
)

const isLayoutLoading = computed(() => layoutQuery.isLoading.value)
const isLayoutNotFound = computed(
  () => !isSupportedPageCode.value || isPageSchemaRequestErrorStatus(layoutQuery.error.value, 404)
)
const isLayoutError = computed(() => layoutQuery.isError.value && !isLayoutNotFound.value)

const pageTitle = computed(() => layoutQuery.data.value?.pageName || '销售目标版本管理')
const layoutVersion = computed(() => layoutQuery.data.value?.layoutVersion ?? '')
const currentUser = (import.meta.env.VITE_OTB_ACTOR as string | undefined) ?? 'frontend-user'
const committedFilters = ref<Record<string, string>>({})
const queryNonce = ref(0)

function normalizeToken(input: string | undefined) {
  if (!input) return ''
  return input.toLowerCase().replace(/[\s_-]/g, '')
}

function toLayoutNode(input: unknown): LayoutNode | null {
  if (!input || typeof input !== 'object') return null
  const node = input as LayoutNode
  if (!node.key || !node.node_type) return null
  return node
}

function sortByOrder<T extends { display_order?: number }>(items: T[]) {
  return [...items].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
}

const rootNodes = computed(() => {
  const tree = layoutQuery.data.value?.layoutTree
  if (!Array.isArray(tree)) return [] as LayoutNode[]
  const nodes = tree.map(toLayoutNode).filter((item): item is LayoutNode => Boolean(item))
  return sortByOrder(nodes).filter((node) => node.visible !== false)
})

function findRegion(type: string) {
  const normalizedType = normalizeToken(type)
  return rootNodes.value.find((node) => normalizeToken(node.node_type) === normalizedType)
}

function getChildren(node: LayoutNode | undefined): LayoutNode[] {
  if (!node || !Array.isArray(node.children)) return []
  return sortByOrder(node.children.map(toLayoutNode).filter((item): item is LayoutNode => Boolean(item))).filter((item) => item.visible !== false)
}

const filtersRegion = computed(() => findRegion('filters_region'))
const actionsRegion = computed(() => findRegion('actions_region'))
const tableRegion = computed(() => findRegion('table_region'))

const filtersRegionTitle = computed(() => filtersRegion.value?.title || '筛选区')
const filterNodes = computed(() => getChildren(filtersRegion.value).filter((node) => normalizeToken(node.node_type) === 'filter'))
const actionNodes = computed(() => getChildren(actionsRegion.value).filter((node) => normalizeToken(node.node_type) === 'action'))
const tableNode = computed(() => getChildren(tableRegion.value).find((node) => normalizeToken(node.node_type) === 'table'))

const filterValues = reactive<Record<string, string>>({})
const filterOptionsMap = reactive<Record<string, RuntimeSelectOption[]>>({})
const searchKeywords = reactive<Record<string, string>>({})

function readSelectedAsFilterString(value: unknown): string {
  if (Array.isArray(value)) return value.map((item) => String(item)).join(',')
  if (value === undefined || value === null) return ''
  return String(value)
}

watch(
  filterNodes,
  (nodes) => {
    const nodeKeys = new Set(nodes.map((node) => node.key))

    Object.keys(filterValues).forEach((key) => {
      if (!nodeKeys.has(key)) {
        delete filterValues[key]
      }
    })

    Object.keys(filterOptionsMap).forEach((key) => {
      if (!nodeKeys.has(key)) {
        delete filterOptionsMap[key]
      }
    })
    Object.keys(searchKeywords).forEach((key) => {
      if (!nodeKeys.has(key)) {
        delete searchKeywords[key]
      }
    })

    nodes.forEach((node) => {
      if (!(node.key in filterValues)) {
        const behavior = (node.behavior ?? {}) as LayoutFilterBehavior
        filterValues[node.key] = readSelectedAsFilterString(behavior.selected)
      }
      if (!(node.key in searchKeywords)) {
        searchKeywords[node.key] = ''
      }
    })
  },
  { immediate: true }
)

function filterControlType(node: LayoutNode) {
  const behavior = (node.behavior ?? {}) as LayoutFilterBehavior
  return behavior.control_type ?? 'select'
}

function filterPlaceholder(node: LayoutNode) {
  const behavior = (node.behavior ?? {}) as LayoutFilterBehavior
  return behavior.placeholder || '请输入'
}

function splitFilterValues(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function getFilterOptions(node: LayoutNode) {
  const dynamic = filterOptionsMap[node.key]
  if (dynamic && dynamic.length > 0) return dynamic

  const behavior = (node.behavior ?? {}) as LayoutFilterBehavior
  return behavior.options ?? []
}

function isFilterSearchEnabled(node: LayoutNode) {
  if (node.key === 'target_version') return true
  const behavior = (node.behavior ?? {}) as LayoutFilterBehavior & { searchable?: boolean }
  return behavior.searchable === true
}

function setSearchKeyword(node: LayoutNode, event: Event) {
  searchKeywords[node.key] = (event.target as HTMLInputElement).value
}

function getFilteredOptions(node: LayoutNode) {
  const options = getFilterOptions(node)
  if (!isFilterSearchEnabled(node)) return options

  const keyword = (searchKeywords[node.key] ?? '').trim().toLowerCase()
  if (!keyword) return options
  return options.filter((option) => {
    const label = String(option.label ?? '').toLowerCase()
    const value = String(option.value ?? '').toLowerCase()
    return label.includes(keyword) || value.includes(keyword)
  })
}

function multiSelectSummary(node: LayoutNode) {
  const values = splitFilterValues(filterValues[node.key] ?? '')
  if (values.length === 0) {
    return filterPlaceholder(node) || '请选择'
  }
  const options = getFilterOptions(node)
  const labels = values.map((value) => options.find((option) => String(option.value) === value)?.label ?? value)
  if (labels.length <= 2) return labels.join('，')
  return `${labels.slice(0, 2).join('，')} +${labels.length - 2}`
}

function singleSelectSummary(node: LayoutNode) {
  const value = String(filterValues[node.key] ?? '').trim()
  if (!value) return filterPlaceholder(node) || '请选择'
  const option = getFilterOptions(node).find((item) => String(item.value) === value)
  return option?.label ?? value
}

function isMultiOptionSelected(filterKey: string, optionValue: string | number | boolean) {
  const selected = splitFilterValues(filterValues[filterKey] ?? '')
  return selected.includes(String(optionValue))
}

function isSingleOptionSelected(filterKey: string, optionValue: string | number | boolean) {
  return String(filterValues[filterKey] ?? '') === String(optionValue)
}

function toggleMultiOption(node: LayoutNode, optionValue: string | number | boolean, event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  const selected = new Set(splitFilterValues(filterValues[node.key] ?? ''))
  const normalizedValue = String(optionValue)
  if (checked) {
    selected.add(normalizedValue)
  } else {
    selected.delete(normalizedValue)
  }
  filterValues[node.key] = [...selected].join(',')

  const behavior = (node.behavior ?? {}) as LayoutFilterBehavior
  if (behavior.relation?.reload_on_change) {
    optionsReloadNonce.value += 1
  }
}

function dropdownId(filterKey: string) {
  return `filter-dropdown-${filterKey}`
}

function closeDropdownByKey(filterKey: string) {
  const details = document.getElementById(dropdownId(filterKey))
  if (details) {
    details.removeAttribute('open')
  }
}

function selectSingleOption(node: LayoutNode, optionValue: string | number | boolean | '', event: Event) {
  filterValues[node.key] = String(optionValue)
  searchKeywords[node.key] = ''
  const behavior = (node.behavior ?? {}) as LayoutFilterBehavior
  if (behavior.relation?.reload_on_change) {
    optionsReloadNonce.value += 1
  }
  event.preventDefault()
  event.stopPropagation()
  window.setTimeout(() => {
    closeDropdownByKey(node.key)
  }, 0)
}

function isSingleValueInOptions(value: string, options: RuntimeSelectOption[]) {
  if (!value) return false
  return options.some((option) => String(option.value) === value)
}

function isMultiValueInOptions(value: string, options: RuntimeSelectOption[]) {
  const selected = splitFilterValues(value)
  if (selected.length === 0) return false
  const optionValues = new Set(options.map((option) => String(option.value)))
  return selected.every((item) => optionValues.has(item))
}

function isFilterValueValid(node: LayoutNode, value: string, options: RuntimeSelectOption[]) {
  const controlType = filterControlType(node)
  const behavior = (node.behavior ?? {}) as LayoutFilterBehavior

  if (controlType === 'input') {
    if (!behavior.required) return true
    return value.trim().length > 0
  }

  if (controlType === 'multi_select') return isMultiValueInOptions(value, options)
  return isSingleValueInOptions(value, options)
}

let filterOptionsReqId = 0
const optionsReloadNonce = ref(0)
watch(
  () =>
    JSON.stringify({
      layoutVersion: layoutVersion.value,
      reloadNonce: optionsReloadNonce.value,
      filters: Object.keys(filterValues)
        .sort()
        .reduce<Record<string, string>>((acc, key) => {
          acc[key] = filterValues[key]
          return acc
        }, {}),
      nodes: filterNodes.value.map((node) => ({
        key: node.key,
        endpoint: node.api?.endpoint,
        method: node.api?.method,
      })),
    }),
  async () => {
    const nodes = filterNodes.value
    if (nodes.length === 0) return

    const currentFilters = { ...filterValues }
    const reqId = ++filterOptionsReqId

    for (const node of nodes) {
      const behavior = (node.behavior ?? {}) as LayoutFilterBehavior
      const staticOptions = behavior.options ?? []
      let nextOptions = staticOptions
      let selected = behavior.selected
      const dependsOn = behavior.relation?.depends_on ?? []
      const optionFilters = dependsOn.reduce<Record<string, string>>((acc, key) => {
        const value = (currentFilters[key] ?? '').trim()
        if (value) acc[key] = value
        return acc
      }, {})

      if (node.api?.endpoint) {
        try {
          const response = await fetchRuntimeFilterOptions({
            endpoint: node.api.endpoint,
            method: node.api.method,
            payloadMode: node.api.payload_mode,
            filterKey: node.key,
            filters: optionFilters,
          })
          if (reqId !== filterOptionsReqId) return
          nextOptions = response.options.length > 0 ? response.options : staticOptions
          selected = response.selected ?? behavior.selected
        } catch {
          nextOptions = staticOptions
        }
      }

      filterOptionsMap[node.key] = nextOptions

      const currentValue = filterValues[node.key] ?? ''
      if (!isFilterValueValid(node, currentValue, nextOptions)) {
        const fallback = readSelectedAsFilterString(selected) || String(nextOptions[0]?.value ?? '')
        filterValues[node.key] = fallback
        currentFilters[node.key] = fallback
      } else {
        currentFilters[node.key] = currentValue
      }
    }
  },
  { immediate: true }
)

function setFilterValue(node: LayoutNode, event: Event) {
  const controlType = filterControlType(node)

  if (controlType === 'multi_select') {
    const target = event.target as HTMLSelectElement
    filterValues[node.key] = Array.from(target.selectedOptions)
      .map((option) => option.value)
      .join(',')
  } else {
    const target = event.target as HTMLSelectElement | HTMLInputElement
    filterValues[node.key] = target.value
  }

  const behavior = (node.behavior ?? {}) as LayoutFilterBehavior
  if (behavior.relation?.reload_on_change) {
    optionsReloadNonce.value += 1
  }
}

function resetFilterValuesToDefault() {
  filterNodes.value.forEach((node) => {
    const behavior = (node.behavior ?? {}) as LayoutFilterBehavior
    filterValues[node.key] = readSelectedAsFilterString(behavior.selected)
  })
}

const tableBehavior = computed(() => ((tableNode.value?.behavior ?? {}) as LayoutTableBehavior) || null)
const rowKeyField = computed(() => tableBehavior.value?.row_key_field ?? 'row_key')
function collectActiveFilters() {
  return Object.keys(filterValues).reduce<Record<string, string>>((acc, key) => {
    const value = (filterValues[key] ?? '').trim()
    if (value) acc[key] = value
    return acc
  }, {})
}

const requiredFiltersPayload = computed(() => committedFilters.value)
const rowActions = computed<LayoutRowAction[]>(() => {
  const actions = tableBehavior.value?.row_actions ?? []
  return [...actions].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
})

function mapContractColumn(column: NonNullable<LayoutTableBehavior['table_contract']>['columns'][number]): RuntimeTableColumn {
  return {
    key: column.key,
    title: column.title,
    dataType: column.data_type ?? 'string',
    width: column.width ?? null,
    sortable: column.sortable ?? false,
    filterable: column.filterable ?? false,
    editable: column.editable ?? false,
    hidden: column.hidden ?? false,
    fixed: column.fixed ?? null,
  }
}

const contractColumns = computed(() => {
  const columns = tableBehavior.value?.table_contract?.columns ?? []
  return columns.map(mapContractColumn).filter((column) => !column.hidden)
})

const tableSchemaApi = computed(() => tableBehavior.value?.schema_api ?? null)
const tableQueryApi = computed(() => tableBehavior.value?.query_api ?? tableNode.value?.api ?? null)

const schemaQuery = useQuery({
  queryKey: computed(() => [
    'sales-target-layout-table-schema',
    layoutVersion.value,
    queryNonce.value,
    tableSchemaApi.value?.endpoint,
    JSON.stringify(requiredFiltersPayload.value),
  ]),
  enabled: computed(() => Boolean(tableSchemaApi.value?.endpoint)),
  queryFn: () =>
    fetchRuntimeTableSchema({
      endpoint: tableSchemaApi.value!.endpoint!,
      method: tableSchemaApi.value?.method,
      payloadMode: tableSchemaApi.value?.payload_mode,
      filters: requiredFiltersPayload.value,
    }),
})

const tableQuery = useQuery({
  queryKey: computed(() => [
    'sales-target-layout-table-data',
    layoutVersion.value,
    queryNonce.value,
    tableQueryApi.value?.endpoint,
    JSON.stringify(requiredFiltersPayload.value),
  ]),
  enabled: computed(() => Boolean(tableQueryApi.value?.endpoint)),
  queryFn: () =>
    fetchRuntimeTableData({
      endpoint: tableQueryApi.value!.endpoint!,
      method: tableQueryApi.value?.method,
      payloadMode: tableQueryApi.value?.payload_mode,
      filters: requiredFiltersPayload.value,
      rowKeyField: rowKeyField.value,
    }),
})

const isSchemaLoading = computed(() => schemaQuery.isLoading.value)
const isTableLoading = computed(() => tableQuery.isLoading.value)
const schemaErrorMessage = computed(() => {
  const error = schemaQuery.error.value
  return error instanceof Error ? error.message : ''
})
const tableErrorMessage = computed(() => {
  const error = tableQuery.error.value
  return error instanceof Error ? error.message : ''
})

const dataRows = computed<TableViewRow[]>(() => tableQuery.data.value?.rows ?? [])
const renderedColumns = computed<RuntimeTableColumn[]>(() => {
  const schemaColumns = schemaQuery.data.value?.columns ?? []
  if (schemaColumns.length > 0) return schemaColumns
  return contractColumns.value
})
const rowActionsByColumn = computed(() => {
  return rowActions.value.reduce<Record<string, LayoutRowAction[]>>((acc, action) => {
    const columnKey = action.column_key ?? 'operation'
    if (!acc[columnKey]) {
      acc[columnKey] = []
    }
    acc[columnKey].push(action)
    return acc
  }, {})
})
const tableColumns = computed<RuntimeTableColumn[]>(() => {
  const columns = [...renderedColumns.value]
  Object.keys(rowActionsByColumn.value).forEach((columnKey) => {
    const exists = columns.some((column) => column.key === columnKey)
    if (!exists) {
      columns.push({
        key: columnKey,
        title: '操作',
        dataType: 'string',
        width: 160,
        sortable: false,
        filterable: false,
        editable: false,
        hidden: false,
        fixed: null,
      })
    }
  })
  return columns
})

const rowSelection = ref<Record<string, boolean>>({})

const IndeterminateCheckbox = defineComponent({
  props: {
    checked: { type: Boolean, default: false },
    indeterminate: { type: Boolean, default: false },
    onChange: { type: Function, required: true },
  },
  setup(props) {
    return () =>
      h('input', {
        type: 'checkbox',
        checked: props.checked,
        onChange: props.onChange,
        ref: (element: HTMLInputElement | null) => {
          if (element) element.indeterminate = props.indeterminate
        },
      })
  },
})

function formatCellValue(value: RuntimeCellPrimitive) {
  if (value === null || value === undefined) return ''
  if (typeof value === 'number') return value.toLocaleString('zh-CN')
  if (typeof value === 'boolean') return value ? '是' : '否'
  return String(value)
}

function rowActionId(action: LayoutRowAction, row: TableViewRow) {
  const actionKey = action.key ?? action.column_key ?? action.endpoint_template ?? 'row-action'
  return `${actionKey}::${row.rowKey}`
}

function rowActionLabel(action: LayoutRowAction) {
  return action.label ?? action.title ?? '操作'
}

function rowActionButtonClass(action: LayoutRowAction) {
  const token = normalizeToken(action.key ?? action.label ?? action.title)
  if (token.includes('delete')) return 'danger'
  return ''
}

const pendingRowActionKey = ref('')
const columnHelper = createColumnHelper<TableViewRow>()
const columns = computed<ColumnDef<TableViewRow, unknown>[]>(() => {
  const selectionColumn = columnHelper.display({
    id: 'select',
    header: ({ table }) =>
      h(IndeterminateCheckbox, {
        checked: table.getIsAllRowsSelected(),
        indeterminate: table.getIsSomeRowsSelected(),
        onChange: table.getToggleAllRowsSelectedHandler(),
      }),
    cell: ({ row }) =>
      h(IndeterminateCheckbox, {
        checked: row.getIsSelected(),
        indeterminate: row.getIsSomeSelected(),
        onChange: row.getToggleSelectedHandler(),
      }),
    meta: { width: 40 },
  })

  const dataColumns = tableColumns.value.map((column) => {
    const rowColumnActions = rowActionsByColumn.value[column.key] ?? []
    if (rowColumnActions.length > 0) {
      return columnHelper.display({
        id: column.key,
        header: column.title,
        cell: ({ row }) =>
          h(
            'div',
            { class: 'row-action-group' },
            rowColumnActions.map((action) =>
              h(
                'button',
                {
                  type: 'button',
                  class: ['row-action-btn', rowActionButtonClass(action)],
                  disabled: pendingRowActionKey.value === rowActionId(action, row.original),
                  onClick: () => {
                    void handleRowAction(action, row.original)
                  },
                },
                rowActionLabel(action)
              )
            )
          ),
        meta: {
          width: column.width,
        },
      })
    }

    return columnHelper.accessor((row) => row.data[column.key], {
      id: column.key,
      header: column.title,
      cell: (info) => formatCellValue(info.getValue() as RuntimeCellPrimitive),
      meta: {
        width: column.width,
      },
    })
  })

  return [selectionColumn, ...dataColumns]
})

const table = useVueTable({
  get data() {
    return dataRows.value
  },
  get columns() {
    return columns.value
  },
  state: {
    get rowSelection() {
      return rowSelection.value
    },
  },
  onRowSelectionChange: (updater) => {
    rowSelection.value = typeof updater === 'function' ? updater(rowSelection.value) : updater
  },
  enableRowSelection: true,
  getRowId: (row) => String(row.rowKey),
  getCoreRowModel: getCoreRowModel(),
})

const selectedRowsRaw = computed(() => table.getSelectedRowModel().rows.map((row) => row.original.raw))

const pendingActionKey = ref('')
const createActionNode = ref<LayoutNode | null>(null)
const createDialogValues = reactive<Record<string, string>>({})
const createDialogOptionsMap = reactive<Record<string, RuntimeSelectOption[]>>({})
const uploadActionNode = ref<LayoutNode | null>(null)
const uploadFile = ref<File | null>(null)
const promptDialog = reactive<PromptDialogState>({
  visible: false,
  mode: 'alert',
  type: 'default',
  title: '提示',
  message: '',
  confirmText: '确定',
  cancelText: '取消',
})
let promptResolver: ((confirmed: boolean) => void) | null = null

const isCreateDialogOpen = computed(() => Boolean(createActionNode.value))
const isSubmittingCreate = computed(() => Boolean(createActionNode.value) && pendingActionKey.value === createActionNode.value?.key)

function closePromptDialog(confirmed: boolean) {
  promptDialog.visible = false
  const resolver = promptResolver
  promptResolver = null
  if (resolver) resolver(confirmed)
}

function openPromptDialog(input: {
  mode?: PromptDialogMode
  type?: PromptDialogType
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
}) {
  if (promptResolver) {
    promptResolver(false)
    promptResolver = null
  }
  promptDialog.mode = input.mode ?? 'alert'
  promptDialog.type = input.type ?? 'default'
  promptDialog.title = input.title || '提示'
  promptDialog.message = input.message
  promptDialog.confirmText = input.confirmText || '确定'
  promptDialog.cancelText = input.cancelText || '取消'
  promptDialog.visible = true
}

function showConfirmDialog(input: {
  title?: string
  message: string
  type?: PromptDialogType
  confirmText?: string
  cancelText?: string
}) {
  openPromptDialog({
    mode: 'confirm',
    title: input.title,
    message: input.message,
    type: input.type,
    confirmText: input.confirmText,
    cancelText: input.cancelText,
  })
  return new Promise<boolean>((resolve) => {
    promptResolver = resolve
  })
}

function setOperationMessage(message: string, error = false) {
  openPromptDialog({
    mode: 'alert',
    title: error ? '操作失败' : '操作结果',
    message,
    type: error ? 'error' : 'default',
  })
}

function handlePromptConfirm() {
  closePromptDialog(true)
}

function handlePromptCancel() {
  closePromptDialog(false)
}

const isUploadDialogOpen = computed(() => Boolean(uploadActionNode.value))
const isUploadingAction = computed(() => Boolean(uploadActionNode.value) && pendingActionKey.value === uploadActionNode.value?.key)
const uploadDialogTitle = computed(() => uploadActionNode.value?.title || '导入')
const uploadAccept = computed(() => {
  const behavior = uploadActionNode.value ? actionBehavior(uploadActionNode.value) : null
  const accept = behavior?.post_action?.interaction?.accept
  if (Array.isArray(accept)) return accept.join(',')
  if (typeof accept === 'string' && accept.trim()) return accept
  return '.xlsx'
})
const uploadFileName = computed(() => (uploadFile.value ? `已选择：${uploadFile.value.name}` : '尚未选择文件'))

function closeUploadDialog() {
  uploadActionNode.value = null
  uploadFile.value = null
}

function handleUploadFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  uploadFile.value = input.files?.[0] ?? null
}

function triggerDownload(url: string, fileName?: string) {
  const link = document.createElement('a')
  link.href = url
  if (fileName) {
    link.download = fileName
  }
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  if (url.startsWith('blob:')) {
    window.setTimeout(() => {
      URL.revokeObjectURL(url)
    }, 10_000)
  }
}

function actionBehavior(node: LayoutNode) {
  return ((node.behavior ?? {}) as LayoutActionBehavior) || {}
}

function actionToken(node: LayoutNode) {
  return normalizeToken(node.key || node.title)
}

function isQueryAction(node: LayoutNode) {
  const token = actionToken(node)
  return token === 'query' || token === 'search' || token.includes('query') || token.includes('查询')
}

function isResetAction(node: LayoutNode) {
  const token = actionToken(node)
  return token === 'reset' || token.includes('reset') || token.includes('重置')
}

function isFileUploadAction(node: LayoutNode) {
  const postType = normalizeToken(actionBehavior(node).post_action?.interaction?.type)
  return postType === 'fileupload'
}

function isSalesRollingVersionCreateAction(node: LayoutNode) {
  if (!isSalesRollingVersionPage.value) return false
  const token = actionToken(node)
  return token.includes('create') || token.includes('创建')
}

function toObjectRecord(value: unknown) {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
}

function normalizeCreateDialogControlType(input: unknown): CreateDialogControlType {
  const token = normalizeToken(typeof input === 'string' ? input : undefined)
  if (token === 'number') return 'number'
  if (token === 'multiselect') return 'multi_select'
  if (token === 'select') return 'select'
  return 'input'
}

function resolveScopeFromFilters() {
  const scopeKey = filterNodes.value.find((node) => {
    const token = normalizeToken(node.key)
    const titleToken = normalizeToken(node.title)
    return token.includes('scope') || titleToken.includes('渠道范围') || titleToken.includes('scope')
  })?.key
  const value = scopeKey ? String(filterValues[scopeKey] ?? '').trim() : ''
  return value || 'EC'
}

function resolveCreateDialogFields(node: LayoutNode): CreateDialogFieldDefinition[] {
  const behavior = actionBehavior(node)
  const interaction = toObjectRecord(behavior.post_action?.interaction)
  const form = toObjectRecord(interaction?.form) ?? toObjectRecord(behavior.post_action)
  const rawFields =
    (Array.isArray(interaction?.fields) && interaction?.fields) ||
    (Array.isArray(interaction?.form_fields) && interaction?.form_fields) ||
    (Array.isArray(form?.fields) && form?.fields) ||
    []

  return rawFields
    .map((field) => {
      const record = toObjectRecord(field)
      if (!record) return null
      const key = String(record.key ?? record.name ?? record.field ?? '').trim()
      if (!key) return null
      const label = String(record.title ?? record.label ?? key).trim()
      const controlType = normalizeCreateDialogControlType(record.control_type ?? record.type ?? record.control)
      const placeholder = String(record.placeholder ?? '')
      const defaultValue = record.default_value ?? record.default ?? record.selected
      const optionsRaw = Array.isArray(record.options) ? record.options : []
      const options = optionsRaw
        .map((option) => {
          const optionRecord = toObjectRecord(option)
          if (!optionRecord) return null
          const value = optionRecord.value
          if (value === undefined || value === null) return null
          return {
            label: String(optionRecord.label ?? value),
            value: value as string | number | boolean,
          }
        })
        .filter((option): option is RuntimeSelectOption => Boolean(option))

      const apiRaw = toObjectRecord(record.api) ?? toObjectRecord(record.options_api)
      const api: LayoutApiConfig | undefined = apiRaw
        ? {
            endpoint: typeof apiRaw.endpoint === 'string' ? apiRaw.endpoint : undefined,
            method:
              typeof apiRaw.method === 'string'
                ? (apiRaw.method.toUpperCase() as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE')
                : undefined,
            payload_mode: typeof apiRaw.payload_mode === 'string' ? apiRaw.payload_mode : undefined,
          }
        : typeof record.options_source === 'string'
          ? {
              endpoint: record.options_source,
              method:
                typeof record.options_method === 'string'
                  ? (record.options_method.toUpperCase() as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE')
                  : undefined,
              payload_mode: undefined,
            }
          : undefined

      const relationRecord = toObjectRecord(record.relation) ?? toObjectRecord(record.behavior)
      const dependsOn = Array.isArray(relationRecord?.depends_on)
        ? relationRecord?.depends_on.map((item) => String(item))
        : undefined
      const reloadOnChange = relationRecord?.reload_on_change === true

      return {
        key,
        label,
        controlType,
        required: record.required === true,
        placeholder,
        disabled: record.disabled === true,
        defaultValue,
        options,
        api,
        relation: {
          depends_on: dependsOn,
          reload_on_change: reloadOnChange,
        },
      } satisfies CreateDialogFieldDefinition
    })
    .filter((field): field is CreateDialogFieldDefinition => Boolean(field))
}

const createDialogFields = computed(() => (createActionNode.value ? resolveCreateDialogFields(createActionNode.value) : []))

function createDialogFieldPlaceholder(field: CreateDialogFieldDefinition) {
  if (field.placeholder.trim()) return field.placeholder
  if (field.controlType === 'select' || field.controlType === 'multi_select') return '请选择'
  return '请输入'
}

function getCreateFieldValue(fieldKey: string) {
  return createDialogValues[fieldKey] ?? ''
}

function setCreateFieldValue(field: CreateDialogFieldDefinition, event: Event) {
  if (field.controlType === 'multi_select') {
    const select = event.target as HTMLSelectElement
    const values = Array.from(select.selectedOptions).map((option) => option.value)
    createDialogValues[field.key] = values.join(',')
    return
  }
  createDialogValues[field.key] = (event.target as HTMLInputElement | HTMLSelectElement).value
}

function getCreateFieldMultiValues(fieldKey: string) {
  return splitFilterValues(createDialogValues[fieldKey] ?? '')
}

function getCreateFieldOptions(field: CreateDialogFieldDefinition) {
  const options = createDialogOptionsMap[field.key]
  if (options && options.length > 0) return options
  return field.options
}

function closeCreateDialog() {
  createActionNode.value = null
  Object.keys(createDialogValues).forEach((key) => delete createDialogValues[key])
  Object.keys(createDialogOptionsMap).forEach((key) => delete createDialogOptionsMap[key])
}

function openCreateDialog(node: LayoutNode) {
  createActionNode.value = node
  Object.keys(createDialogValues).forEach((key) => delete createDialogValues[key])
  Object.keys(createDialogOptionsMap).forEach((key) => delete createDialogOptionsMap[key])

  const fields = resolveCreateDialogFields(node)
  fields.forEach((field) => {
    const lowerKey = normalizeToken(field.key)
    const hasScopeMeaning = lowerKey.includes('scope') || normalizeToken(field.label).includes('渠道范围')
    const defaultValue = field.defaultValue
    const nextValue =
      defaultValue === undefined || defaultValue === null || String(defaultValue).trim() === ''
        ? hasScopeMeaning
          ? resolveScopeFromFilters()
          : ''
        : Array.isArray(defaultValue)
          ? defaultValue.map((item) => String(item)).join(',')
          : String(defaultValue)
    createDialogValues[field.key] = nextValue
    createDialogOptionsMap[field.key] = field.options
  })
}

let createDialogOptionsReqId = 0
watch(
  () =>
    JSON.stringify({
      open: isCreateDialogOpen.value,
      fields: createDialogFields.value.map((field) => ({
        key: field.key,
        endpoint: field.api?.endpoint,
        method: field.api?.method,
        payload_mode: field.api?.payload_mode,
      })),
      values: Object.keys(createDialogValues)
        .sort()
        .reduce<Record<string, string>>((acc, key) => {
          acc[key] = createDialogValues[key] ?? ''
          return acc
        }, {}),
    }),
  async () => {
    if (!isCreateDialogOpen.value) return
    const reqId = ++createDialogOptionsReqId
    const currentValues = { ...createDialogValues }

    for (const field of createDialogFields.value) {
      if (!field.api?.endpoint) continue

      const dependsOn = field.relation?.depends_on ?? []
      const optionFilters =
        dependsOn.length > 0
          ? dependsOn.reduce<Record<string, string>>((acc, key) => {
              const value = (currentValues[key] ?? '').trim()
              if (value) acc[key] = value
              return acc
            }, {})
          : Object.entries(currentValues).reduce<Record<string, string>>((acc, [key, value]) => {
              const trimmed = value.trim()
              if (trimmed) acc[key] = trimmed
              return acc
            }, {})

      try {
        const response = await fetchRuntimeFilterOptions({
          endpoint: field.api.endpoint,
          method: field.api.method,
          payloadMode: field.api.payload_mode,
          filterKey: field.key,
          filters: optionFilters,
        })
        if (reqId !== createDialogOptionsReqId) return
        createDialogOptionsMap[field.key] = response.options

        const nextValue = createDialogValues[field.key] ?? ''
        const options = response.options
        if (field.controlType === 'multi_select') {
          if (nextValue && !isMultiValueInOptions(nextValue, options)) {
            createDialogValues[field.key] = ''
          }
        } else if (field.controlType === 'select') {
          if (nextValue && !isSingleValueInOptions(nextValue, options)) {
            createDialogValues[field.key] = ''
          }
        }
      } catch {
        if (reqId !== createDialogOptionsReqId) return
        createDialogOptionsMap[field.key] = field.options
      }
    }
  }
)

function resolveActionContextBindings(node: LayoutNode, usingPostAction: boolean) {
  const behavior = actionBehavior(node)
  const source = usingPostAction && behavior.post_action?.context_bindings ? behavior.post_action.context_bindings : behavior.context_bindings
  return {
    bindFilters: source?.filters !== false,
    bindRows: source?.selected_rows === true,
  }
}

function resolveContextValue(binding: string, row: TableViewRow) {
  if (binding === '$current_user') return currentUser
  const rawValue = row.raw[binding]
  if (rawValue !== undefined && rawValue !== null) return rawValue
  const dataValue = row.data[binding]
  if (dataValue !== undefined && dataValue !== null) return dataValue
  return undefined
}

function buildRowActionEndpoint(action: LayoutRowAction, row: TableViewRow) {
  const endpointTemplate = action.endpoint_template
  if (!endpointTemplate) return null

  const pathParams = action.context_bindings?.path_params ?? {}
  let endpoint = endpointTemplate
  Object.entries(pathParams).forEach(([paramKey, binding]) => {
    const value = resolveContextValue(binding, row)
    endpoint = endpoint.split(`{${paramKey}}`).join(encodeURIComponent(String(value ?? '')))
  })

  const queryFilters = Object.entries(action.context_bindings?.query ?? {}).reduce<Record<string, string>>((acc, [key, binding]) => {
    const value = resolveContextValue(binding, row)
    if (value !== undefined && value !== null && String(value).trim()) {
      acc[key] = String(value).trim()
    }
    return acc
  }, {})

  return {
    endpoint,
    queryFilters,
  }
}

function actionButtonClass(node: LayoutNode) {
  const style = actionBehavior(node).button_style ?? 'secondary'
  return style
}

function isActionDisabled(node: LayoutNode) {
  if (pendingActionKey.value === node.key) return true
  if (isQueryAction(node) || isResetAction(node)) {
    return isSchemaLoading.value || isTableLoading.value
  }

  const requiredFilters = node.api?.required_filters ?? []
  if (requiredFilters.some((key) => !String(filterValues[key] ?? '').trim())) {
    return true
  }

  const bindRows = actionBehavior(node).context_bindings?.selected_rows === true
  if (bindRows && selectedRowsRaw.value.length === 0) {
    return true
  }

  return false
}

const actionMutation = useMutation({
  mutationFn: async ({ node, file }: { node: LayoutNode; file?: File }) => {
    const usingPostAction = Boolean(file)
    const { bindFilters, bindRows } = resolveActionContextBindings(node, usingPostAction)
    const behavior = actionBehavior(node)

    return executeRuntimeAction({
      endpoint: node.api?.endpoint ?? '',
      method: node.api?.method,
      payloadMode: node.api?.payload_mode,
      filters: bindFilters ? { ...filterValues } : {},
      selectedRows: bindRows ? selectedRowsRaw.value : [],
      file,
      requestContentType: behavior.post_action?.request?.content_type,
      fileFieldName:
        behavior.post_action?.request?.form_fields?.file_field ??
        behavior.post_action?.request?.file_field ??
        behavior.post_action?.request?.file_key,
    })
  },
})

async function handleRowAction(action: LayoutRowAction, row: TableViewRow) {
  const prepared = buildRowActionEndpoint(action, row)
  if (!prepared) {
    setOperationMessage('行操作缺少 endpoint_template 配置', true)
    return
  }

  if (action.need_confirm) {
    const confirmed = await showConfirmDialog({
      title: '请确认操作',
      message: action.confirm_text || `确认执行「${rowActionLabel(action)}」吗？`,
      type: 'default',
    })
    if (!confirmed) return
  }

  const actionId = rowActionId(action, row)
  try {
    pendingRowActionKey.value = actionId
    const result = await executeRuntimeAction({
      endpoint: prepared.endpoint,
      method: action.method ?? 'POST',
      payloadMode: 'query_from_filters',
      filters: prepared.queryFilters,
      selectedRows: [],
      forceQueryParams: true,
    })

    if (result.downloadUrl) {
      triggerDownload(result.downloadUrl, result.fileName)
    }

    setOperationMessage(action.success_toast || result.message)

    const refreshTargets = action.refresh_targets ?? ['table']
    if (refreshTargets.includes('table')) {
      await tableQuery.refetch()
    }
    if (refreshTargets.includes('filters')) {
      optionsReloadNonce.value += 1
    }
  } catch (error) {
    setOperationMessage(error instanceof Error ? error.message : '行操作失败', true)
  } finally {
    pendingRowActionKey.value = ''
  }
}

async function runAction(node: LayoutNode, file?: File) {
  if (!node.api?.endpoint) {
    setOperationMessage(`按钮 ${node.title} 缺少 endpoint 配置`, true)
    return false
  }

  const behavior = actionBehavior(node)
  if (behavior.need_confirm && !file) {
    const confirmed = await showConfirmDialog({
      title: '请确认操作',
      message: behavior.confirm_text || `确认执行「${node.title}」吗？`,
      type: 'default',
    })
    if (!confirmed) return false
  }

  try {
    pendingActionKey.value = node.key
    const result = await actionMutation.mutateAsync({ node, file })

    if (result.downloadUrl) {
      triggerDownload(result.downloadUrl, result.fileName)
    }

    setOperationMessage(behavior.success_toast || result.message)

    const refreshTargets = behavior.refresh_targets ?? []
    if (refreshTargets.includes('table')) {
      await tableQuery.refetch()
    }
    if (refreshTargets.includes('filters')) {
      optionsReloadNonce.value += 1
    }
    return true
  } catch (error) {
    setOperationMessage(error instanceof Error ? error.message : '操作失败', true)
    return false
  } finally {
    pendingActionKey.value = ''
  }
}

async function runQueryAction(node: LayoutNode) {
  try {
    pendingActionKey.value = node.key
    committedFilters.value = collectActiveFilters()
    queryNonce.value += 1
    await Promise.all([schemaQuery.refetch(), tableQuery.refetch()])
  } catch (error) {
    setOperationMessage(error instanceof Error ? error.message : '查询失败', true)
  } finally {
    pendingActionKey.value = ''
  }
}

async function runResetAction(node: LayoutNode) {
  try {
    pendingActionKey.value = node.key
    resetFilterValuesToDefault()
    rowSelection.value = {}
    committedFilters.value = collectActiveFilters()
    queryNonce.value += 1
    await Promise.all([schemaQuery.refetch(), tableQuery.refetch()])
  } catch (error) {
    setOperationMessage(error instanceof Error ? error.message : '重置失败', true)
  } finally {
    pendingActionKey.value = ''
  }
}

async function handleAction(node: LayoutNode) {
  if (isQueryAction(node)) {
    await runQueryAction(node)
    return
  }

  if (isResetAction(node)) {
    await runResetAction(node)
    return
  }

  if (isSalesRollingVersionCreateAction(node)) {
    openCreateDialog(node)
    return
  }

  if (isFileUploadAction(node)) {
    uploadActionNode.value = node
    uploadFile.value = null
    return
  }

  await runAction(node)
}

function compactPayload(payload: Record<string, unknown>) {
  return Object.entries(payload).reduce<Record<string, unknown>>((acc, [key, value]) => {
    if (value === undefined || value === null) return acc
    if (typeof value === 'string' && value.trim() === '') return acc
    acc[key] = value
    return acc
  }, {})
}

function resolveCreatePayloadFieldMap(node: LayoutNode) {
  return actionBehavior(node).post_action?.request?.form_fields ?? {}
}

function mapCreatePayloadByFieldMap(payload: Record<string, unknown>, fieldMap: Record<string, string | undefined>) {
  const mapped = Object.entries(payload).reduce<Record<string, unknown>>((acc, [sourceKey, value]) => {
    const directTarget = fieldMap[sourceKey]
    if (typeof directTarget === 'string' && directTarget.trim()) {
      acc[directTarget] = value
      return acc
    }

    const reverseEntry = Object.entries(fieldMap).find(([targetKey, sourceValue]) => {
      if (!sourceValue || !sourceValue.trim()) return false
      return sourceValue === sourceKey && targetKey.trim().length > 0
    })
    if (reverseEntry) {
      acc[reverseEntry[0]] = value
      return acc
    }

    acc[sourceKey] = value
    return acc
  }, {})

  const actorTarget = fieldMap['actor']
  if (typeof actorTarget === 'string' && actorTarget.trim() && mapped[actorTarget] === undefined) {
    mapped[actorTarget] = currentUser
  }
  return mapped
}

function normalizeCreateFieldValue(field: CreateDialogFieldDefinition, value: string) {
  const trimmed = value.trim()
  if (!trimmed) return undefined

  if (field.controlType === 'multi_select') {
    const values = splitFilterValues(value)
    return values.length > 0 ? values : undefined
  }

  if (field.controlType === 'number') {
    const numberValue = Number(trimmed)
    return Number.isFinite(numberValue) ? numberValue : undefined
  }

  return trimmed
}

function buildCreateDialogPayload() {
  const payload = createDialogFields.value.reduce<Record<string, unknown>>((acc, field) => {
    const value = normalizeCreateFieldValue(field, createDialogValues[field.key] ?? '')
    if (value !== undefined) {
      acc[field.key] = value
    }
    return acc
  }, {})

  const fieldMap = createActionNode.value ? resolveCreatePayloadFieldMap(createActionNode.value) : {}
  return compactPayload(mapCreatePayloadByFieldMap(payload, fieldMap))
}

function toStringFilters(payload: Record<string, unknown>) {
  return Object.entries(payload).reduce<Record<string, string>>((acc, [key, value]) => {
    if (value === undefined || value === null) return acc
    if (typeof value === 'string') {
      const trimmed = value.trim()
      if (!trimmed) return acc
      acc[key] = trimmed
      return acc
    }
    acc[key] = String(value)
    return acc
  }, {})
}

async function submitCreateDialog() {
  if (!createActionNode.value) return
  if (!createActionNode.value.api?.endpoint) {
    setOperationMessage('创建按钮缺少 endpoint 配置', true)
    return
  }
  if (createDialogFields.value.length === 0) {
    setOperationMessage('创建表单字段未配置', true)
    return
  }

  const missingField = createDialogFields.value.find((field) => {
    if (!field.required) return false
    const value = normalizeCreateFieldValue(field, createDialogValues[field.key] ?? '')
    return value === undefined
  })
  if (missingField) {
    setOperationMessage(`请填写必填项：${missingField.label}`, true)
    return
  }

  const payload = buildCreateDialogPayload()
  const configuredPayloadMode = createActionNode.value.api?.payload_mode
  const payloadMode = configuredPayloadMode && configuredPayloadMode !== 'none' ? configuredPayloadMode : 'raw_body'
  const payloadFilters = toStringFilters(payload)

  try {
    pendingActionKey.value = createActionNode.value.key
    const result = await executeRuntimeAction({
      endpoint: createActionNode.value.api?.endpoint ?? '',
      method: createActionNode.value.api?.method ?? 'POST',
      payloadMode,
      filters: payloadMode === 'raw_body' ? {} : payloadFilters,
      selectedRows: [],
      body: payloadMode === 'raw_body' ? payload : undefined,
    })

    const behavior = actionBehavior(createActionNode.value)
    setOperationMessage(behavior.success_toast || result.message)
    closeCreateDialog()

    const refreshTargets = behavior.refresh_targets ?? ['table']
    if (refreshTargets.includes('table')) {
      await tableQuery.refetch()
    }
    if (refreshTargets.includes('filters')) {
      optionsReloadNonce.value += 1
    }
  } catch (error) {
    setOperationMessage(error instanceof Error ? error.message : '创建版本失败', true)
  } finally {
    pendingActionKey.value = ''
  }
}

async function submitUploadDialog() {
  if (!uploadActionNode.value || !uploadFile.value) {
    setOperationMessage('请先选择上传文件', true)
    return
  }

  const success = await runAction(uploadActionNode.value, uploadFile.value)
  if (success) {
    closeUploadDialog()
  }
}

function columnStyle(width: number | null | undefined) {
  if (!width) return undefined
  return {
    width: `${width}px`,
    minWidth: `${width}px`,
  }
}
</script>

<style scoped>
.page {
  padding: 24px 28px 32px;
  color: #1a1a1a;
  background: linear-gradient(180deg, #f7f9ff 0%, #ffffff 240px);
}

.page-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.page-header h2 {
  margin: 0;
  font-size: 22px;
}

.layout-version {
  color: #5f6b84;
  font-size: 12px;
}

.panel {
  border: 1px solid #d7dff0;
  border-radius: 12px;
  background: #fff;
  padding: 14px 16px;
}

.panel-title {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 12px;
}

.filters-panel {
  margin-bottom: 14px;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(200px, 1fr));
  gap: 12px;
}

.field {
  display: grid;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
}

.field input,
.field select {
  height: 34px;
  border: 1px solid #cad3e2;
  border-radius: 8px;
  padding: 0 10px;
  background: #fff;
}

.field select[multiple] {
  min-height: 88px;
  padding: 6px 10px;
}

.single-select,
.multi-select {
  position: relative;
}

.single-select-summary,
.multi-select-summary {
  height: 34px;
  border: 1px solid #cad3e2;
  border-radius: 8px;
  padding: 7px 10px;
  background: #fff;
  cursor: pointer;
  list-style: none;
  user-select: none;
  color: #1f2f48;
}

.single-select-summary::-webkit-details-marker,
.multi-select-summary::-webkit-details-marker {
  display: none;
}

.single-select-summary::marker,
.multi-select-summary::marker {
  content: '';
}

.single-select[open] .single-select-summary,
.multi-select[open] .multi-select-summary {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.single-select-menu,
.multi-select-menu {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% - 1px);
  border: 1px solid #cad3e2;
  border-top: none;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  background: #fff;
  max-height: 220px;
  overflow: auto;
  z-index: 10;
}

.dropdown-search {
  width: calc(100% - 16px);
  margin: 8px;
  height: 32px;
  border: 1px solid #cad3e2;
  border-radius: 6px;
  padding: 0 8px;
  box-sizing: border-box;
  font-size: 12px;
  color: #1f2f48;
}

.single-select-option,
.multi-select-option {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  font-size: 13px;
  text-align: left;
}

.single-select-option {
  border: none;
  background: #fff;
  color: #1f2f48;
  cursor: pointer;
}

.single-select-option.selected {
  background: #edf2ff;
}

.single-select-option:hover {
  background: #f5f8ff;
}

.multi-select-option {
  font-weight: 500;
}

.single-select-option + .single-select-option,
.multi-select-option + .multi-select-option {
  border-top: 1px solid #eef2fa;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 8px 0 14px;
  flex-wrap: wrap;
}

.toolbar-label {
  font-weight: 600;
}

.link-btn {
  border: none;
  background: transparent;
  color: #1f59d6;
  cursor: pointer;
  text-decoration: underline;
  font-weight: 600;
  padding: 0;
}

.link-btn.primary {
  color: #1f59d6;
}

.link-btn.secondary {
  color: #1f59d6;
}

.link-btn.danger {
  color: #c03333;
}

.link-btn.ghost {
  color: #667085;
}

.link-btn:disabled {
  color: #98a4ba;
  cursor: not-allowed;
  text-decoration: none;
}

.operation-tip {
  margin-left: auto;
  color: #1f7a4d;
  font-size: 13px;
  font-weight: 600;
}

.operation-tip.error {
  color: #c03333;
}

.table-card {
  border: 1px solid #c9d2e3;
  border-radius: 12px;
  padding: 12px;
  background: #fff;
  overflow: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  min-width: 980px;
}

.table th,
.table td {
  border: 1px solid #d4dceb;
  padding: 8px 10px;
  font-size: 13px;
  vertical-align: middle;
}

.table th {
  background: #edf2ff;
  color: #1f2f48;
  font-weight: 700;
}

.row-action-group {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.row-action-btn {
  border: none;
  background: transparent;
  color: #1f59d6;
  text-decoration: underline;
  cursor: pointer;
  padding: 0;
  font-size: 12px;
}

.row-action-btn.danger {
  color: #c03333;
}

.row-action-btn:disabled {
  color: #98a4ba;
  cursor: not-allowed;
  text-decoration: none;
}

.state {
  padding: 26px 12px;
  text-align: center;
  font-weight: 600;
}

.state.error {
  color: #c03030;
}

.empty-state {
  padding: 26px 0;
  text-align: center;
  color: #6c778d;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(16, 24, 40, 0.32);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 2000;
}

.modal {
  width: min(520px, 100%);
  border-radius: 12px;
  background: #fff;
  border: 1px solid #d7dff0;
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.18);
  padding: 16px;
}

.prompt-card {
  width: min(460px, 100%);
  border: 1px solid #dbe3f2;
}

.modal-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 14px;
}

.prompt-title {
  font-size: 32px;
  font-weight: 700;
  color: #1f2f48;
  margin-bottom: 10px;
  line-height: 1.25;
}

.prompt-message {
  font-size: 14px;
  color: #1f2f48;
  line-height: 1.6;
}

.prompt-default,
.prompt-success,
.prompt-warning,
.prompt-error,
.prompt-info {
  background: #ffffff;
}

.upload-field {
  display: grid;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}

.create-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 12px;
}

.create-field {
  display: grid;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
}

.create-field input,
.create-field select {
  height: 34px;
  border: 1px solid #cad3e2;
  border-radius: 8px;
  padding: 0 10px;
  background: #fff;
}

.create-field select[multiple] {
  min-height: 90px;
  height: auto;
  padding: 8px 10px;
}

.upload-file-name {
  margin-top: 10px;
  font-size: 12px;
  color: #5f6b84;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 16px;
}

.primary-btn,
.ghost-btn {
  height: 34px;
  border-radius: 8px;
  padding: 0 14px;
  font-weight: 600;
  cursor: pointer;
}

.primary-btn {
  border: 1px solid #1f59d6;
  background: #1f59d6;
  color: #fff;
}

.ghost-btn {
  border: 1px solid #cad3e2;
  background: #fff;
  color: #334155;
}

.primary-btn:disabled,
.ghost-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

@media (max-width: 980px) {
  .page {
    padding: 20px 16px 30px;
  }

  .filters-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 620px) {
  .filters-grid {
    grid-template-columns: 1fr;
  }

  .create-form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
