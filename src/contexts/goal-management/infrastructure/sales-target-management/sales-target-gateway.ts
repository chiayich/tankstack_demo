import type {
  CreateSalesTargetVersionPayload,
  SalesTargetDownloadResult,
  SalesTargetFilters,
  SalesTargetImportResult,
  SalesTargetVersion,
} from '../../domain/sales-target-management/types'

const API_BASE_URL =
  (import.meta.env.VITE_GOAL_API_BASE_URL as string | undefined) ??
  (import.meta.env.VITE_OTB_API_BASE_URL as string | undefined) ??
  'http://localhost:8002'
const USE_MOCK = (import.meta.env.VITE_USE_MOCK as string | undefined) !== 'false'
const ACTOR = (import.meta.env.VITE_OTB_ACTOR as string | undefined) ?? 'frontend-user'

interface ApiEnvelope<T> {
  code: number
  data: T
  msg: string
  success: boolean
}

interface SalesTargetVersionApi {
  id: string
  version_name: string
  year: number
  target_type: '经营' | '渠道'
  scope: 'EC' | 'ALL'
  status: '草稿' | '已发布' | '已归档'
  source: '人工导入' | '系统生成'
  full_year_target: number
  h1_target: number
  h2_target: number
  imported_at: string
  updated_at: string
  created_by: string
}

interface SalesTargetListResponseApi {
  rows?: SalesTargetVersionApi[]
  items?: SalesTargetVersionApi[]
  list?: SalesTargetVersionApi[]
}

interface CreateSalesTargetVersionPayloadApi {
  year: number
  target_type: '经营' | '渠道'
  scope: 'EC' | 'ALL'
  full_year_target: number
  h1_target: number
  h2_target: number
  created_by: string
}

interface DownloadResponseApi {
  file_name: string
  download_url?: string
}

interface ImportResponseApi {
  imported_count: number
  failed_count: number
  message: string
}

let mockVersions: SalesTargetVersion[] = [
  {
    id: '27_TG_C_260101',
    versionName: '27_TG_C_260101',
    year: 2027,
    targetType: '渠道',
    scope: 'EC',
    status: '已发布',
    source: '人工导入',
    fullYearTarget: 1500,
    h1Target: 780,
    h2Target: 720,
    importedAt: '2026-01-01 10:00',
    updatedAt: '2026-01-03 11:20',
    createdBy: '张三',
  },
  {
    id: '27_TG_M_260101',
    versionName: '27_TG_M_260101',
    year: 2027,
    targetType: '经营',
    scope: 'EC',
    status: '草稿',
    source: '系统生成',
    fullYearTarget: 1680,
    h1Target: 820,
    h2Target: 860,
    importedAt: '2026-01-01 09:20',
    updatedAt: '2026-01-02 18:00',
    createdBy: '李四',
  },
  {
    id: '26_TG_C_250101',
    versionName: '26_TG_C_250101',
    year: 2026,
    targetType: '渠道',
    scope: 'ALL',
    status: '已归档',
    source: '人工导入',
    fullYearTarget: 1430,
    h1Target: 680,
    h2Target: 750,
    importedAt: '2025-01-01 16:30',
    updatedAt: '2025-12-31 23:59',
    createdBy: '王五',
  },
]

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
  return typeof value === 'object' && value !== null && 'success' in value && 'data' in value
}

async function requestJson<T>(path: string, options?: RequestInit, query?: Record<string, string>) {
  const response = await fetch(buildUrl(path, query), options)
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`)
  }
  const payload = (await response.json()) as T | ApiEnvelope<T>
  if (isApiEnvelope<T>(payload)) {
    if (!payload.success) {
      throw new Error(payload.msg || `Request failed with code ${payload.code}`)
    }
    return payload.data
  }
  return payload as T
}

function mapSalesTargetFromApi(source: SalesTargetVersionApi): SalesTargetVersion {
  return {
    id: source.id,
    versionName: source.version_name,
    year: source.year,
    targetType: source.target_type,
    scope: source.scope,
    status: source.status,
    source: source.source,
    fullYearTarget: source.full_year_target,
    h1Target: source.h1_target,
    h2Target: source.h2_target,
    importedAt: source.imported_at,
    updatedAt: source.updated_at,
    createdBy: source.created_by,
  }
}

function mapCreatePayloadToApi(payload: CreateSalesTargetVersionPayload): CreateSalesTargetVersionPayloadApi {
  return {
    year: payload.year,
    target_type: payload.targetType,
    scope: payload.scope,
    full_year_target: payload.fullYearTarget,
    h1_target: payload.h1Target,
    h2_target: payload.h2Target,
    created_by: payload.createdBy,
  }
}

function toApiQuery(filters: SalesTargetFilters) {
  const query: Record<string, string> = {}
  if (filters.version) query.version = filters.version
  if (filters.year) query.year = filters.year
  if (filters.type) query.target_type = filters.type
  if (filters.status) query.status = filters.status
  if (filters.scope) query.scope = filters.scope
  if (filters.createdBy) query.created_by = filters.createdBy
  return query
}

function matchesFilter(value: string, filter: string) {
  if (!filter) return true
  return value.toLowerCase().includes(filter.trim().toLowerCase())
}

function formatDateTime(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

function formatDateToken(date: Date) {
  const year = String(date.getFullYear()).slice(-2)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}${month}${day}`
}

function nextMockVersionName(year: number, targetType: '经营' | '渠道') {
  const yearToken = String(year).slice(-2)
  const typeToken = targetType === '渠道' ? 'C' : 'M'
  const dateToken = formatDateToken(new Date())
  let name = `${yearToken}_TG_${typeToken}_${dateToken}`
  let sequence = 1
  while (mockVersions.some((row) => row.versionName === name)) {
    sequence += 1
    name = `${yearToken}_TG_${typeToken}_${dateToken}${String(sequence).padStart(2, '0')}`
  }
  return name
}

export async function fetchSalesTargetVersions(filters: SalesTargetFilters) {
  if (USE_MOCK) {
    const filtered = mockVersions.filter((item) => {
      const versionOk = matchesFilter(item.versionName, filters.version)
      const yearOk = filters.year ? String(item.year) === filters.year : true
      const typeOk = filters.type ? item.targetType === filters.type : true
      const statusOk = filters.status ? item.status === filters.status : true
      const scopeOk = filters.scope ? item.scope === filters.scope : true
      const creatorOk = matchesFilter(item.createdBy, filters.createdBy)
      return versionOk && yearOk && typeOk && statusOk && scopeOk && creatorOk
    })

    return Promise.resolve(filtered)
  }

  const response = await requestJson<SalesTargetListResponseApi | SalesTargetVersionApi[]>(
    '/goal-management/sales-targets',
    undefined,
    toApiQuery(filters)
  )
  const list = Array.isArray(response) ? response : response.rows ?? response.items ?? response.list ?? []
  return list.map(mapSalesTargetFromApi)
}

export async function createSalesTargetVersion(payload: CreateSalesTargetVersionPayload) {
  if (USE_MOCK) {
    const now = formatDateTime(new Date())
    const versionName = nextMockVersionName(payload.year, payload.targetType)
    const created: SalesTargetVersion = {
      id: versionName,
      versionName,
      year: payload.year,
      targetType: payload.targetType,
      scope: payload.scope,
      status: '草稿',
      source: '系统生成',
      fullYearTarget: payload.fullYearTarget,
      h1Target: payload.h1Target,
      h2Target: payload.h2Target,
      importedAt: now,
      updatedAt: now,
      createdBy: payload.createdBy,
    }
    mockVersions = [created, ...mockVersions]
    return Promise.resolve(created)
  }

  const response = await requestJson<SalesTargetVersionApi>('/goal-management/sales-targets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mapCreatePayloadToApi(payload)),
  })
  return mapSalesTargetFromApi(response)
}

export async function deleteSalesTargetVersions(ids: string[]) {
  if (!ids.length) return

  if (USE_MOCK) {
    mockVersions = mockVersions.filter((row) => !ids.includes(row.id))
    return
  }

  await requestJson<null>('/goal-management/sales-targets', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids, actor: ACTOR }),
  })
}

export async function downloadSalesTargetTemplate(): Promise<SalesTargetDownloadResult> {
  if (USE_MOCK) {
    return Promise.resolve({ fileName: '销售目标导入模板.xlsx' })
  }

  const response = await requestJson<DownloadResponseApi>('/goal-management/sales-targets/template')
  return {
    fileName: response.file_name,
    downloadUrl: response.download_url,
  }
}

export async function exportSalesTargetVersions(filters: SalesTargetFilters): Promise<SalesTargetDownloadResult> {
  if (USE_MOCK) {
    return Promise.resolve({
      fileName: `销售目标版本_${formatDateToken(new Date())}.xlsx`,
    })
  }

  const response = await requestJson<DownloadResponseApi>(
    '/goal-management/sales-targets/export',
    undefined,
    toApiQuery(filters)
  )
  return {
    fileName: response.file_name,
    downloadUrl: response.download_url,
  }
}

export async function importSalesTargetFile(file: File, actor: string): Promise<SalesTargetImportResult> {
  if (USE_MOCK) {
    const now = new Date()
    const year = now.getFullYear() + 1
    const targetType: '渠道' | '经营' = file.name.includes('经营') ? '经营' : '渠道'
    const versionName = nextMockVersionName(year, targetType)
    mockVersions = [
      {
        id: versionName,
        versionName,
        year,
        targetType,
        scope: 'EC',
        status: '草稿',
        source: '人工导入',
        fullYearTarget: targetType === '经营' ? 1800 : 1650,
        h1Target: targetType === '经营' ? 900 : 830,
        h2Target: targetType === '经营' ? 900 : 820,
        importedAt: formatDateTime(now),
        updatedAt: formatDateTime(now),
        createdBy: actor || ACTOR,
      },
      ...mockVersions,
    ]

    return Promise.resolve({
      importedCount: 1,
      failedCount: 0,
      message: `已导入文件：${file.name}`,
    })
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('actor', actor)

  const response = await requestJson<ImportResponseApi>('/goal-management/sales-targets/import', {
    method: 'POST',
    body: formData,
  })

  return {
    importedCount: response.imported_count,
    failedCount: response.failed_count,
    message: response.message,
  }
}
