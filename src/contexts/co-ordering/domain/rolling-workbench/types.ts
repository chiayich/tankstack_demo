export type RollingWorkbenchFilters = Record<string, string>

export type SelectValue = string | number | boolean

export interface SelectOption {
  label: string
  value: SelectValue
}

export interface SelectData {
  options: SelectOption[]
  selected?: SelectValue | SelectValue[] | null
}

export interface RollingWorkbenchOptions {
  otbVersion: SelectData
  yearSeason: SelectData
  category: SelectData
}

export interface PageSchemaFilter {
  key: string
  title: string
  controlType: 'select' | 'multi_select' | 'input'
  required: boolean
  options: SelectOption[]
  selected?: SelectValue | SelectValue[] | null
  placeholder?: string | null
  optionsSource?: string
  optionsMethod?: 'GET' | 'POST'
  reloadOnChange?: boolean
}

export interface PageSchemaMetricCard {
  key: string
  title: string
  valueType: 'currency' | 'percent' | 'number' | 'string'
  sourceField: string
  precision?: number
  sourceEndpoint?: string
}

export interface PageSchemaButton {
  key: string
  label: string
  actionType: 'api' | 'download'
  buttonStyle?: 'primary' | 'secondary' | 'danger' | 'ghost'
  needConfirm?: boolean
  confirmText?: string | null
  endpoint?: string
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  refreshTargets?: string[]
}

export interface PageSchemaLayoutBlock {
  key: string
  visible: boolean
  displayOrder: number
}

export interface PageSchemaStyleToken {
  key: string
  value: string
}

export interface PageSchemaTableColumnNode {
  key: string
  title: string
  nodeType: 'group' | 'leaf'
  dataType: TableDataType | null
  width: number | null
  sortable: boolean
  filterable: boolean
  editable: boolean
  hidden: boolean
  fixed: TableFixed
  children: PageSchemaTableColumnNode[]
}

export interface PageSchemaTable {
  key: string
  title: string
  rowKeyField: string
  requiredFilters: string[]
  schemaEndpoint?: string
  queryEndpoint?: string
  saveEndpoint?: string
  columns: TableColumn[]
  columnTree: PageSchemaTableColumnNode[]
}

export interface PageSchemaLoadStage {
  key: string
  stageType?: string
  endpoint?: string
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  target?: string
  enabled: boolean
}

export interface RollingWorkbenchPageSchema {
  pageCode: string
  pageName: string
  layoutVersion?: string
  layoutBlocks: PageSchemaLayoutBlock[]
  styleTokens: PageSchemaStyleToken[]
  filters: PageSchemaFilter[]
  metricCards: PageSchemaMetricCard[]
  buttons: PageSchemaButton[]
  tables: PageSchemaTable[]
  loadStages: PageSchemaLoadStage[]
  layoutTree?: unknown
  table: PageSchemaTable | null
}

export interface RollingWorkbenchSummary {
  currentMonthPlannedAmount: number
  cumulativeOrderAmount: number
  otbRemainingAmount: number
  cumulativeProgress: number
  seasonalPlanAmount: number
}

export type TableDataType = 'string' | 'number' | 'boolean'
export type TableFixed = 'left' | 'right' | null
export type TableSortOrder = 'asc' | 'desc' | null
export type TablePrimitive = string | number | boolean | null
export type RowMode = 'inherit' | 'editableRow' | 'readonlyRow'
export type CellEditability = 'editable' | 'readonly'

export interface TableColumn {
  key: string
  title: string
  dataType: TableDataType
  width: number | null
  sortable: boolean
  filterable: boolean
  editable: boolean
  hidden: boolean
  fixed: TableFixed
}

export interface TableSort {
  field: string | null
  order: TableSortOrder
}

export interface TablePage {
  pageNo: number
  pageSize: number
  total: number
}

export interface RollingWorkbenchTableRow {
  rowKey: number
  data: Record<string, TablePrimitive>
  config: {
    rowCode: string
    rowName: string
    rowMode: RowMode
    cellEditability: Record<string, CellEditability>
  }
}

export interface TableChange {
  rowKey: number
  field: string
  value: TablePrimitive
}

export interface RollingWorkbenchData {
  schemaVersion: string
  summary: RollingWorkbenchSummary
  columns: TableColumn[]
  rows: RollingWorkbenchTableRow[]
  page: TablePage
  sort: TableSort
  filters: Record<string, unknown>
}

export interface RollingWorkbenchActionResult {
  message: string
  summary: RollingWorkbenchSummary
}

export interface RollingWorkbenchConfirmResult extends RollingWorkbenchActionResult {
  pushBatchNo: string
}

export interface RollingWorkbenchExportResult {
  message: string
  fileName?: string
  downloadUrl?: string
}

export interface RollingWorkbenchButtonResult extends RollingWorkbenchExportResult {
  summary?: RollingWorkbenchSummary
  pushBatchNo?: string
}
