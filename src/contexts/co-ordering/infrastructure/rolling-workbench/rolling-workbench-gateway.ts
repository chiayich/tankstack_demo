import type {
  CellEditability,
  PageSchemaButton,
  PageSchemaFilter,
  PageSchemaLayoutBlock,
  PageSchemaLoadStage,
  PageSchemaMetricCard,
  PageSchemaStyleToken,
  PageSchemaTable,
  PageSchemaTableColumnNode,
  RollingWorkbenchButtonResult,
  RollingWorkbenchData,
  RollingWorkbenchFilters,
  RollingWorkbenchPageSchema,
  RollingWorkbenchSummary,
  TableColumn,
  RollingWorkbenchTableRow,
  SelectData,
  TableChange,
  TablePage,
  TableSort,
  TableSortOrder,
  TablePrimitive,
} from '../../domain/rolling-workbench/types'
import { fetchPageSchemaLayout } from '../../../../shared/infrastructure/page-schema/layout-gateway'

const API_BASE_URL = (import.meta.env.VITE_OTB_API_BASE_URL as string | undefined) ?? 'http://localhost:8002'
const ACTOR = (import.meta.env.VITE_OTB_ACTOR as string | undefined) ?? 'frontend-user'

interface SelectOptionApi {
  label: string
  value: string | number | boolean
}

interface SelectDataApi {
  options: SelectOptionApi[]
  selected?: string | number | boolean | Array<string | number | boolean> | null
}
type SelectDataMapApi = Record<string, SelectDataApi>

interface PageSchemaFilterApi {
  key: string
  title: string
  control_type: 'select' | 'multi_select' | 'input'
  required: boolean
  options: SelectOptionApi[]
  selected?: string | number | boolean | Array<string | number | boolean> | null
  placeholder?: string | null
  options_source?: string
  options_method?: 'GET' | 'POST'
  behavior?: {
    reload_on_change?: boolean
  }
}

interface PageSchemaMetricCardApi {
  key: string
  title: string
  value_type: 'currency' | 'percent' | 'number' | 'string'
  source_field: string
  precision?: number
  source_endpoint?: string
}

interface PageSchemaButtonApi {
  key: string
  label: string
  action_type: 'api' | 'download'
  button_style?: 'primary' | 'secondary' | 'danger' | 'ghost'
  need_confirm?: boolean
  confirm_text?: string | null
  endpoint?: string
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  refresh_targets?: string[]
}

interface PageSchemaLayoutBlockApi {
  key: string
  visible: boolean
  display_order: number
}

interface PageSchemaStyleTokenApi {
  key: string
  value: string
}

interface PageSchemaTableColumnNodeApi {
  key: string
  title: string
  node_type: 'group' | 'leaf'
  data_type: 'string' | 'number' | 'boolean' | null
  width: number | null
  sortable: boolean
  filterable: boolean
  editable: boolean
  hidden: boolean
  fixed: 'left' | 'right' | null
  children: PageSchemaTableColumnNodeApi[]
}

interface PageSchemaTableApi {
  key: string
  title: string
  row_key_field: string
  required_filters: string[]
  schema_endpoint?: string
  query_endpoint?: string
  save_endpoint?: string
  columns: TableColumnApi[]
  column_tree: PageSchemaTableColumnNodeApi[]
}

interface PageSchemaResponseApi {
  page_code: string
  page_name: string
  layout_version?: string
  layout_tree?: unknown
  layout_blocks?: PageSchemaLayoutBlockApi[]
  style_tokens?: PageSchemaStyleTokenApi[]
  filters?: PageSchemaFilterApi[]
  metric_cards?: PageSchemaMetricCardApi[]
  buttons?: PageSchemaButtonApi[]
  tables?: PageSchemaTableApi[]
  load_stages?: PageSchemaLoadStageApi[]
  table?: PageSchemaTableApi | null
}

interface PageSchemaLoadStageApi {
  key?: string
  stage_key?: string
  stage_code?: string
  stage_type?: string
  type?: string
  endpoint?: string
  source_endpoint?: string
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  target?: string
  enabled?: boolean
}

interface RollingWorkbenchSummaryApi {
  current_month_planned_amount: number
  cumulative_order_amount: number
  otb_remaining_amount: number
  cumulative_progress: number
  seasonal_plan_amount: number
}

interface TableRowApi {
  row_key: number
  data: Record<string, unknown>
  config: {
    row_code: string
    row_name: string
    row_mode?: 'inherit' | 'editable_row' | 'readonly_row'
    cell_editability?: Record<string, 'editable' | 'readonly'>
  }
}

interface TablePageApi {
  page_no: number
  page_size: number
  total: number
}

interface TableSortApi {
  field: string | null
  order: 'asc' | 'desc' | null
}

interface RollingWorkbenchTableQueryResponseApi {
  schema_version: string
  rows: TableRowApi[]
  page: TablePageApi
  sort: TableSortApi
  filters: Record<string, unknown>
}

interface TableColumnApi {
  key: string
  title: string
  data_type: 'string' | 'number' | 'boolean'
  width: number | null
  sortable: boolean
  filterable: boolean
  editable: boolean
  hidden: boolean
  fixed: 'left' | 'right' | null
}

interface RollingWorkbenchTableSchemaResponseApi {
  schema_version: string
  columns: TableColumnApi[]
}

interface TableQueryRequestApi {
  filters: Record<string, string>
  page_no: number
  page_size: number
  sort: {
    field: string | null
    order: 'asc' | 'desc' | null
  }
}

interface PageSchemaRequestApi {
  filters: Record<string, string>
}

interface ActionRequestApi {
  actor: string
  filters: Record<string, string>
}

interface SaveRequestApi extends ActionRequestApi {
  changes: Array<{
    row_key: number
    field: string
    value: string | number | boolean | null
  }>
}

interface ApiEnvelope<T> {
  code: number
  data: T
  msg: string
  success: boolean
}

function buildUrl(path: string, query?: Record<string, string>) {
  const url = new URL(path, API_BASE_URL)
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      url.searchParams.set(key, value)
    })
  }
  return url.toString()
}

function toAbsoluteUrlIfPresent(path?: string) {
  if (!path) return undefined
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return new URL(path, API_BASE_URL).toString()
}

async function requestJson<T>(path: string, options?: RequestInit, query?: Record<string, string>): Promise<T> {
  const response = await fetch(buildUrl(path, query), options)
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`)
  }
  const payload = (await response.json()) as T | ApiEnvelope<T>

  if (isApiEnvelope(payload)) {
    if (!payload.success) {
      throw new Error(payload.msg || `Request failed with code ${payload.code}`)
    }
    return payload.data
  }

  return payload as T
}

function isApiEnvelope<T>(value: unknown): value is ApiEnvelope<T> {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return 'code' in candidate && 'data' in candidate && 'msg' in candidate && 'success' in candidate
}

function toApiFilters(filters: RollingWorkbenchFilters) {
  return Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
    if (typeof value === 'string') {
      acc[key] = value
    }
    return acc
  }, {})
}

function mapSelectData(source: SelectDataApi): SelectData {
  return {
    options: source.options.map((option) => ({
      label: option.label,
      value: option.value,
    })),
    selected: source.selected,
  }
}

function isSelectDataApi(value: unknown): value is SelectDataApi {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return Array.isArray(record.options)
}

function isSelectDataMapApi(value: unknown): value is SelectDataMapApi {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return Object.values(record).some((item) => isSelectDataApi(item))
}

function mapPageSchemaFilter(source: PageSchemaFilterApi): PageSchemaFilter {
  return {
    key: source.key,
    title: source.title,
    controlType: source.control_type,
    required: source.required,
    options: source.options.map((option) => ({ label: option.label, value: option.value })),
    selected: source.selected,
    placeholder: source.placeholder,
    optionsSource: source.options_source,
    optionsMethod: source.options_method,
    reloadOnChange: source.behavior?.reload_on_change,
  }
}

function mapMetricCard(source: PageSchemaMetricCardApi): PageSchemaMetricCard {
  return {
    key: source.key,
    title: source.title,
    valueType: source.value_type,
    sourceField: source.source_field,
    precision: source.precision,
    sourceEndpoint: source.source_endpoint,
  }
}

function mapButton(source: PageSchemaButtonApi): PageSchemaButton {
  return {
    key: source.key,
    label: source.label,
    actionType: source.action_type,
    buttonStyle: source.button_style,
    needConfirm: source.need_confirm,
    confirmText: source.confirm_text,
    endpoint: source.endpoint,
    method: source.method,
    refreshTargets: source.refresh_targets,
  }
}

function mapLayoutBlock(source: PageSchemaLayoutBlockApi): PageSchemaLayoutBlock {
  return {
    key: source.key,
    visible: source.visible,
    displayOrder: source.display_order,
  }
}

function mapStyleToken(source: PageSchemaStyleTokenApi): PageSchemaStyleToken {
  return {
    key: source.key,
    value: source.value,
  }
}

function mapLoadStage(source: PageSchemaLoadStageApi): PageSchemaLoadStage {
  return {
    key: source.key ?? source.stage_key ?? source.stage_code ?? source.type ?? source.stage_type ?? '',
    stageType: source.stage_type ?? source.type,
    endpoint: source.endpoint ?? source.source_endpoint,
    method: source.method,
    target: source.target,
    enabled: source.enabled !== false,
  }
}

function mapTableColumnNode(source: PageSchemaTableColumnNodeApi): PageSchemaTableColumnNode {
  return {
    key: source.key,
    title: source.title,
    nodeType: source.node_type,
    dataType: source.data_type,
    width: source.width,
    sortable: source.sortable,
    filterable: source.filterable,
    editable: source.editable,
    hidden: source.hidden,
    fixed: source.fixed,
    children: (source.children ?? []).map(mapTableColumnNode).filter((node) => !node.hidden),
  }
}

function mapPageSchemaTable(source: PageSchemaTableApi): PageSchemaTable {
  return {
    key: source.key,
    title: source.title,
    rowKeyField: source.row_key_field,
    requiredFilters: source.required_filters ?? [],
    schemaEndpoint: source.schema_endpoint,
    queryEndpoint: source.query_endpoint,
    saveEndpoint: source.save_endpoint,
    columns: source.columns.filter((column) => !column.hidden).map(mapTableColumn),
    columnTree: (source.column_tree ?? []).map(mapTableColumnNode).filter((node) => !node.hidden),
  }
}

function mapTableColumn(source: TableColumnApi): TableColumn {
  return {
    key: source.key,
    title: source.title,
    dataType: source.data_type,
    width: source.width,
    sortable: source.sortable,
    filterable: source.filterable,
    editable: source.editable,
    hidden: source.hidden,
    fixed: source.fixed,
  }
}

function mapSummary(source: RollingWorkbenchSummaryApi): RollingWorkbenchSummary {
  return {
    currentMonthPlannedAmount: source.current_month_planned_amount,
    cumulativeOrderAmount: source.cumulative_order_amount,
    otbRemainingAmount: source.otb_remaining_amount,
    cumulativeProgress: source.cumulative_progress,
    seasonalPlanAmount: source.seasonal_plan_amount,
  }
}

function mapRow(source: TableRowApi): RollingWorkbenchTableRow {
  const rowModeMap: Record<string, RollingWorkbenchTableRow['config']['rowMode']> = {
    inherit: 'inherit',
    editable_row: 'editableRow',
    readonly_row: 'readonlyRow',
  }

  const data: Record<string, TablePrimitive> = {}
  Object.entries(source.data).forEach(([key, value]) => {
    if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      data[key] = value
    } else {
      data[key] = String(value)
    }
  })

  const cellEditability: Record<string, CellEditability> = {}
  Object.entries(source.config.cell_editability ?? {}).forEach(([key, value]) => {
    if (value === 'editable' || value === 'readonly') {
      cellEditability[key] = value
    }
  })

  return {
    rowKey: source.row_key,
    data,
    config: {
      rowCode: source.config.row_code,
      rowName: source.config.row_name,
      rowMode: rowModeMap[source.config.row_mode ?? 'inherit'] ?? 'inherit',
      cellEditability,
    },
  }
}

function mapPage(source: TablePageApi): TablePage {
  return {
    pageNo: source.page_no,
    pageSize: source.page_size,
    total: source.total,
  }
}

function mapSort(source: TableSortApi): TableSort {
  return {
    field: source.field,
    order: source.order as TableSortOrder,
  }
}

function normalizeToken(input?: string | null) {
  if (!input) return ''
  return input.toLowerCase().replace(/[\s_-]/g, '')
}

function detectLoadStageKind(stage: PageSchemaLoadStage): 'tableSchema' | 'tableQuery' | 'summary' | null {
  const tokens = [
    normalizeToken(stage.key),
    normalizeToken(stage.stageType),
    normalizeToken(stage.target),
    normalizeToken(stage.endpoint),
  ]

  if (tokens.some((token) => token.includes('tableschema') || token.includes('columnschema') || token.includes('tablecolumns'))) {
    return 'tableSchema'
  }
  if (tokens.some((token) => token.includes('tablequery') || token.includes('tabledata') || token.includes('querytable'))) {
    return 'tableQuery'
  }
  if (tokens.some((token) => token.includes('summary') || token.includes('metric') || token.includes('card'))) {
    return 'summary'
  }

  return null
}

function toHttpMethod(method: string | undefined, fallback: 'GET' | 'POST'): 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' {
  if (!method) return fallback
  return method.toUpperCase() as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
}

export async function fetchRollingWorkbenchPageSchema(pageCode: string): Promise<RollingWorkbenchPageSchema> {
  const response = await fetchPageSchemaLayout<PageSchemaResponseApi>(pageCode)
  const tables = (response.tables ?? []).map(mapPageSchemaTable)
  const fallbackTable = response.table ? mapPageSchemaTable(response.table) : null
  const primaryTable = tables[0] ?? fallbackTable ?? null

  return {
    pageCode: response.page_code,
    pageName: response.page_name,
    layoutVersion: response.layout_version,
    layoutTree: response.layout_tree,
    layoutBlocks: (response.layout_blocks ?? []).map(mapLayoutBlock),
    styleTokens: (response.style_tokens ?? []).map(mapStyleToken),
    filters: (response.filters ?? []).map(mapPageSchemaFilter),
    metricCards: (response.metric_cards ?? []).map(mapMetricCard),
    buttons: (response.buttons ?? []).map(mapButton),
    tables,
    loadStages: (response.load_stages ?? []).map(mapLoadStage),
    table: primaryTable,
  }
}

export async function fetchRollingWorkbench(
  filters: RollingWorkbenchFilters,
  pageSchema?: RollingWorkbenchPageSchema,
  pageNo = 1,
  pageSize = 200,
  sort: TableSort = { field: null, order: null }
): Promise<RollingWorkbenchData> {
  const requestBody: TableQueryRequestApi = {
    filters: toApiFilters(filters),
    page_no: pageNo,
    page_size: pageSize,
    sort: {
      field: sort.field,
      order: sort.order,
    },
  }

  const apiFilters = toApiFilters(filters)
  const tableSchemaEndpoint = pageSchema?.table?.schemaEndpoint
  const tableQueryEndpoint = pageSchema?.table?.queryEndpoint
  const summaryEndpoint = pageSchema?.metricCards.find((metric) => Boolean(metric.sourceEndpoint))?.sourceEndpoint

  const schemaColumns = pageSchema?.table?.columns ?? []
  let columns = schemaColumns
  let table: RollingWorkbenchTableQueryResponseApi | null = null
  let summary: RollingWorkbenchSummaryApi | null = null

  const loadStages = (pageSchema?.loadStages ?? []).filter((stage) => stage.enabled)
  for (const stage of loadStages) {
    const kind = detectLoadStageKind(stage)
    if (!kind) continue
    const endpoint =
      stage.endpoint ??
      (kind === 'tableSchema' ? tableSchemaEndpoint : kind === 'tableQuery' ? tableQueryEndpoint : summaryEndpoint)
    if (!endpoint) continue

    if (kind === 'tableSchema') {
      if (columns.length === 0) {
        columns = await fetchRollingWorkbenchTableSchemaByEndpoint(filters, endpoint, toHttpMethod(stage.method, 'POST'))
      }
      continue
    }

    if (kind === 'tableQuery') {
      if (!table) {
        const method = toHttpMethod(stage.method, 'POST')
        table =
          method === 'GET'
            ? await requestJson<RollingWorkbenchTableQueryResponseApi>(endpoint, undefined, apiFilters)
            : await requestJson<RollingWorkbenchTableQueryResponseApi>(endpoint, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody),
              })
      }
      continue
    }

    if (kind === 'summary') {
      if (!summary) {
        const method = toHttpMethod(stage.method, 'GET')
        summary =
          method === 'GET'
            ? await requestJson<RollingWorkbenchSummaryApi>(endpoint, undefined, apiFilters)
            : await requestJson<RollingWorkbenchSummaryApi>(endpoint, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filters: apiFilters }),
              })
      }
    }
  }

  if (columns.length === 0) {
    if (!tableSchemaEndpoint) {
      throw new Error('Page schema missing table.schema_endpoint')
    }
    columns = await fetchRollingWorkbenchTableSchemaByEndpoint(filters, tableSchemaEndpoint)
  }

  if (!table) {
    if (!tableQueryEndpoint) {
      throw new Error('Page schema missing table.query_endpoint')
    }
    table = await requestJson<RollingWorkbenchTableQueryResponseApi>(tableQueryEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    })
  }

  if (!summary) {
    if (!summaryEndpoint) {
      throw new Error('Page schema missing metric source_endpoint')
    }
    summary = await requestJson<RollingWorkbenchSummaryApi>(summaryEndpoint, undefined, apiFilters)
  }

  return {
    schemaVersion: pageSchema?.layoutVersion ?? table.schema_version,
    summary: mapSummary(summary),
    columns,
    rows: table.rows.map(mapRow),
    page: mapPage(table.page),
    sort: mapSort(table.sort),
    filters: table.filters,
  }
}

async function fetchRollingWorkbenchTableSchemaByEndpoint(
  filters: RollingWorkbenchFilters,
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST'
): Promise<TableColumn[]> {
  const payload: PageSchemaRequestApi = { filters: toApiFilters(filters) }
  const response =
    method === 'GET'
      ? await requestJson<RollingWorkbenchTableSchemaResponseApi>(endpoint, undefined, payload.filters)
      : await requestJson<RollingWorkbenchTableSchemaResponseApi>(endpoint, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
  return response.columns.filter((column) => !column.hidden).map(mapTableColumn)
}

function normalizeHttpMethod(method: string | undefined, actionType: PageSchemaButton['actionType']) {
  if (method) return method.toUpperCase() as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  return actionType === 'download' ? 'GET' : 'POST'
}

function mapButtonResult(source: Record<string, unknown>): RollingWorkbenchButtonResult {
  const summaryValue = source.summary
  const summary =
    summaryValue && typeof summaryValue === 'object' && 'current_month_planned_amount' in summaryValue
      ? mapSummary(summaryValue as RollingWorkbenchSummaryApi)
      : undefined

  return {
    message: typeof source.message === 'string' ? source.message : '操作成功',
    summary,
    pushBatchNo: typeof source.push_batch_no === 'string' ? source.push_batch_no : undefined,
    fileName: typeof source.file_name === 'string' ? source.file_name : undefined,
    downloadUrl: toAbsoluteUrlIfPresent(typeof source.download_url === 'string' ? source.download_url : undefined),
  }
}

export async function executeRollingWorkbenchButton(
  filters: RollingWorkbenchFilters,
  button: PageSchemaButton,
  changes: TableChange[] = []
): Promise<RollingWorkbenchButtonResult> {
  const endpoint = button.endpoint
  if (!endpoint) {
    throw new Error(`Button endpoint missing for action "${button.key}"`)
  }

  const method = normalizeHttpMethod(button.method, button.actionType)

  if (button.actionType === 'download' || method === 'GET') {
    const response = await requestJson<Record<string, unknown>>(endpoint, undefined, toApiFilters(filters))
    return mapButtonResult(response)
  }

  if (changes.length > 0) {
    const payload: SaveRequestApi = {
      actor: ACTOR,
      filters: toApiFilters(filters),
      changes: changes.map((change) => ({
        row_key: change.rowKey,
        field: change.field,
        value: change.value,
      })),
    }
    const response = await requestJson<Record<string, unknown>>(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return mapButtonResult(response)
  }

  const payload: ActionRequestApi = { actor: ACTOR, filters: toApiFilters(filters) }
  const response = await requestJson<Record<string, unknown>>(endpoint, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return mapButtonResult(response)
}

export async function fetchSelectDataBySchemaFilter(filter: PageSchemaFilter, filters: RollingWorkbenchFilters): Promise<SelectData> {
  if (!filter.optionsSource) {
    return {
      options: filter.options,
      selected: filter.selected,
    }
  }

  const method = filter.optionsMethod || 'GET'
  const apiFilters = toApiFilters(filters)
  const cacheKey = `${method}|${filter.optionsSource}|${JSON.stringify(apiFilters)}`
  const cached = selectSourceRequestCache.get(cacheKey)

  const payloadPromise =
    cached ??
    (method === 'POST'
      ? requestJson<unknown>(filter.optionsSource, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filters: apiFilters }),
        })
      : requestJson<unknown>(filter.optionsSource, undefined, apiFilters))

  selectSourceRequestCache.set(cacheKey, payloadPromise)
  if (selectSourceRequestCache.size > 40) {
    const firstKey = selectSourceRequestCache.keys().next().value
    if (firstKey) {
      selectSourceRequestCache.delete(firstKey)
    }
  }

  const payload = await payloadPromise

  if (isSelectDataApi(payload)) {
    return mapSelectData(payload)
  }

  if (isSelectDataMapApi(payload)) {
    const scoped = payload[filter.key]
    if (isSelectDataApi(scoped)) {
      return mapSelectData(scoped)
    }
  }

  throw new Error(`Invalid options payload for filter "${filter.key}" from "${filter.optionsSource}"`)
}

const selectSourceRequestCache = new Map<string, Promise<unknown>>()
