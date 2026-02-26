const API_BASE_URL =
  (import.meta.env.VITE_GOAL_API_BASE_URL as string | undefined) ??
  (import.meta.env.VITE_OTB_API_BASE_URL as string | undefined) ??
  'http://localhost:8002'

interface ApiEnvelope<T> {
  code: number
  data: T
  msg: string
  success: boolean
}

export interface RuntimeSelectOption {
  label: string
  value: string | number | boolean
}

export interface RuntimeSelectData {
  options: RuntimeSelectOption[]
  selected?: string | number | boolean | Array<string | number | boolean> | null
}

export interface RuntimeTableColumn {
  key: string
  title: string
  dataType: 'string' | 'number' | 'boolean'
  width: number | null
  sortable: boolean
  filterable: boolean
  editable: boolean
  hidden: boolean
  fixed: 'left' | 'right' | null
}

export type RuntimeCellPrimitive = string | number | boolean | null

export interface RuntimeTableRow {
  rowKey: string | number
  data: Record<string, RuntimeCellPrimitive>
  raw: Record<string, unknown>
}

export interface RuntimeTableSchema {
  schemaVersion?: string
  columns: RuntimeTableColumn[]
}

export interface RuntimeTableData {
  schemaVersion?: string
  rows: RuntimeTableRow[]
}

export interface RuntimeActionResult {
  message: string
  fileName?: string
  downloadUrl?: string
  payload?: unknown
}

export interface RuntimeActionExecuteParams {
  endpoint: string
  method?: string
  payloadMode?: string
  filters: Record<string, string>
  selectedRows: Array<Record<string, unknown>>
  body?: Record<string, unknown>
  file?: File
  fileFieldName?: string
  requestContentType?: string
  forceQueryParams?: boolean
}

interface RuntimeTableColumnApi {
  key: string
  title: string
  data_type?: 'string' | 'number' | 'boolean'
  width?: number | null
  sortable?: boolean
  filterable?: boolean
  editable?: boolean
  hidden?: boolean
  fixed?: 'left' | 'right' | null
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

function isApiEnvelope<T>(value: unknown): value is ApiEnvelope<T> {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return 'code' in candidate && 'data' in candidate && 'msg' in candidate && 'success' in candidate
}

function isJsonContentType(contentType: string | null) {
  if (!contentType) return false
  const normalized = contentType.toLowerCase()
  return normalized.includes('application/json') || normalized.includes('+json')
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

interface RequestPayloadResult {
  payload: unknown
  headers: Headers
  contentType: string | null
}

async function requestPayload(path: string, options?: RequestInit, query?: Record<string, string>): Promise<RequestPayloadResult> {
  const response = await fetch(buildUrl(path, query), options)
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`)
  }

  const contentType = response.headers.get('content-type')
  if (isJsonContentType(contentType)) {
    const payload = (await response.json()) as unknown
    if (isApiEnvelope(payload)) {
      if (!payload.success) {
        throw new Error(payload.msg || `Request failed with code ${payload.code}`)
      }
      return {
        payload: payload.data,
        headers: response.headers,
        contentType,
      }
    }
    return {
      payload,
      headers: response.headers,
      contentType,
    }
  }

  return {
    payload: await response.blob(),
    headers: response.headers,
    contentType,
  }
}

function toApiFilters(filters: Record<string, string>) {
  return Object.entries(filters).reduce<Record<string, string>>((acc, [key, value]) => {
    if (typeof value !== 'string') return acc
    const trimmed = value.trim()
    if (!trimmed) return acc
    acc[key] = trimmed
    return acc
  }, {})
}

function toHttpMethod(method: string | undefined, fallback: 'GET' | 'POST' = 'GET') {
  if (!method) return fallback
  return method.toUpperCase() as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
}

function toAbsoluteUrlIfPresent(path?: string) {
  if (!path) return undefined
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return new URL(path, API_BASE_URL).toString()
}

function parseContentDispositionFileName(contentDisposition: string | null): string | undefined {
  if (!contentDisposition) return undefined

  const utf8Match = contentDisposition.match(/filename\\*=UTF-8''([^;]+)/i)
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1])
    } catch {
      return utf8Match[1]
    }
  }

  const asciiMatch = contentDisposition.match(/filename=\"?([^\";]+)\"?/i)
  if (asciiMatch?.[1]) {
    return asciiMatch[1]
  }

  return undefined
}

function isSelectData(value: unknown): value is RuntimeSelectData {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return Array.isArray(record.options)
}

function asRecord(value: unknown) {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
}

function mapSelectData(source: RuntimeSelectData): RuntimeSelectData {
  return {
    options: (source.options ?? []).map((option) => ({ label: option.label, value: option.value })),
    selected: source.selected,
  }
}

function mapTableColumn(source: RuntimeTableColumnApi): RuntimeTableColumn {
  return {
    key: source.key,
    title: source.title,
    dataType: source.data_type ?? 'string',
    width: source.width ?? null,
    sortable: source.sortable ?? false,
    filterable: source.filterable ?? false,
    editable: source.editable ?? false,
    hidden: source.hidden ?? false,
    fixed: source.fixed ?? null,
  }
}

function toPrimitive(value: unknown): RuntimeCellPrimitive {
  if (value === null) return null
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value
  return String(value)
}

export async function fetchRuntimeFilterOptions(params: {
  endpoint: string
  method?: string
  payloadMode?: string
  filterKey: string
  filters: Record<string, string>
}): Promise<RuntimeSelectData> {
  const method = toHttpMethod(params.method, 'GET')
  const apiFilters = toApiFilters(params.filters)

  const payload =
    method === 'GET'
      ? await requestJson<unknown>(params.endpoint, undefined, {
          ...apiFilters,
          filter_key: params.filterKey,
        })
      : await requestJson<unknown>(params.endpoint, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filter_key: params.filterKey,
            filters: apiFilters,
            payload_mode: params.payloadMode,
          }),
        })

  if (isSelectData(payload)) {
    return mapSelectData(payload)
  }

  const record = asRecord(payload)
  if (record) {
    const scoped = record[params.filterKey]
    if (isSelectData(scoped)) {
      return mapSelectData(scoped)
    }

    const options = record.options
    if (Array.isArray(options)) {
      return mapSelectData({ options: options as RuntimeSelectOption[], selected: record.selected as RuntimeSelectData['selected'] })
    }
  }

  return {
    options: [],
    selected: null,
  }
}

export async function fetchRuntimeTableSchema(params: {
  endpoint: string
  method?: string
  payloadMode?: string
  filters: Record<string, string>
}): Promise<RuntimeTableSchema> {
  const method = toHttpMethod(params.method, 'POST')
  const apiFilters = toApiFilters(params.filters)

  const response =
    method === 'GET'
      ? await requestJson<unknown>(params.endpoint, undefined, apiFilters)
      : await requestJson<unknown>(params.endpoint, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filters: apiFilters, payload_mode: params.payloadMode }),
        })

  const record = asRecord(response)
  const columnsRaw = (record?.columns as RuntimeTableColumnApi[] | undefined) ?? []
  return {
    schemaVersion: typeof record?.schema_version === 'string' ? record.schema_version : undefined,
    columns: columnsRaw.map(mapTableColumn).filter((column) => !column.hidden),
  }
}

export async function fetchRuntimeTableData(params: {
  endpoint: string
  method?: string
  payloadMode?: string
  filters: Record<string, string>
  rowKeyField: string
}): Promise<RuntimeTableData> {
  const method = toHttpMethod(params.method, 'POST')
  const apiFilters = toApiFilters(params.filters)

  const response =
    method === 'GET'
      ? await requestJson<unknown>(params.endpoint, undefined, apiFilters)
      : await requestJson<unknown>(params.endpoint, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filters: apiFilters, payload_mode: params.payloadMode }),
        })

  const record = asRecord(response)
  const sourceRows = Array.isArray(record?.rows)
    ? (record?.rows as Array<Record<string, unknown>>)
    : Array.isArray(record?.items)
      ? (record?.items as Array<Record<string, unknown>>)
      : Array.isArray(record?.list)
        ? (record?.list as Array<Record<string, unknown>>)
        : Array.isArray(response)
          ? (response as Array<Record<string, unknown>>)
          : []

  const rows = sourceRows.map((rawRow, index): RuntimeTableRow => {
    const rawData = asRecord(rawRow.data) ?? rawRow
    const data = Object.entries(rawData).reduce<Record<string, RuntimeCellPrimitive>>((acc, [key, value]) => {
      acc[key] = toPrimitive(value)
      return acc
    }, {})

    const rowKey =
      rawRow[params.rowKeyField] ?? rawRow.row_key ?? rawRow.id ?? rawData[params.rowKeyField] ?? rawData.row_key ?? rawData.id ?? index + 1

    return {
      rowKey: typeof rowKey === 'string' || typeof rowKey === 'number' ? rowKey : String(rowKey),
      data,
      raw: rawRow,
    }
  })

  return {
    schemaVersion: typeof record?.schema_version === 'string' ? record.schema_version : undefined,
    rows,
  }
}

export async function executeRuntimeAction(params: RuntimeActionExecuteParams): Promise<RuntimeActionResult> {
  const method = toHttpMethod(params.method, 'POST')
  const apiFilters = toApiFilters(params.filters)
  const selectedRowKeys = params.selectedRows
    .map((row) => row.row_key ?? row.id)
    .filter((value) => value !== undefined && value !== null)
    .map((value) => String(value))

  const query: Record<string, string> = {}
  let options: RequestInit | undefined
  const requestContentType = (params.requestContentType ?? '').toLowerCase()
  const shouldUseMultipart = Boolean(params.file) || requestContentType.includes('multipart/form-data')
  const shouldUseQueryParams = params.forceQueryParams || method === 'GET' || params.payloadMode === 'query_from_filters'

  if (shouldUseMultipart) {
    const formData = new FormData()
    if (params.file) {
      formData.append(params.fileFieldName || 'file', params.file)
    }

    Object.entries(apiFilters).forEach(([key, value]) => {
      formData.append(key, value)
    })
    if (Object.keys(apiFilters).length > 0) {
      formData.append('filters', JSON.stringify(apiFilters))
    }
    if (selectedRowKeys.length > 0) {
      formData.append('selected_row_keys', selectedRowKeys.join(','))
    }

    options = {
      method: method === 'GET' ? 'POST' : method,
      body: formData,
    }
  } else if (shouldUseQueryParams) {
    Object.assign(query, apiFilters)
    if (selectedRowKeys.length > 0) {
      query.selected_row_keys = selectedRowKeys.join(',')
    }
    if (method !== 'GET') {
      options = { method }
    }
  } else if (params.payloadMode === 'raw_body') {
    options = {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params.body ?? {}),
    }
  } else if (params.payloadMode === 'body_filters') {
    options = {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filters: apiFilters,
        selected_row_keys: selectedRowKeys,
      }),
    }
  } else {
    options = {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        selected_row_keys: selectedRowKeys,
      }),
    }
  }

  const { payload, headers, contentType } = await requestPayload(
    params.endpoint,
    options,
    Object.keys(query).length > 0 ? query : undefined
  )

  if (payload instanceof Blob && !isJsonContentType(contentType)) {
    const fileNameFromHeader = parseContentDispositionFileName(headers.get('content-disposition'))
    const fileName = fileNameFromHeader || 'download.xlsx'
    const downloadUrl = URL.createObjectURL(payload)

    return {
      message: '下载已开始',
      fileName,
      downloadUrl,
      payload: null,
    }
  }

  const record = asRecord(payload)

  return {
    message:
      (typeof record?.message === 'string' && record.message) ||
      (typeof record?.msg === 'string' && record.msg) ||
      '操作成功',
    fileName: typeof record?.file_name === 'string' ? record.file_name : undefined,
    downloadUrl: toAbsoluteUrlIfPresent(typeof record?.download_url === 'string' ? record.download_url : undefined),
    payload,
  }
}
