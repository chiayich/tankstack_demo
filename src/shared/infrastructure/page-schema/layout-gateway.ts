const API_BASE_URL = (import.meta.env.VITE_OTB_API_BASE_URL as string | undefined) ?? 'http://localhost:8002'

export const PAGE_CODE_SALES_TARGET_MANAGEMENT = 'sales-target-management' as const
export const PAGE_CODE_SALES_ROLLING_VERSION = 'sales-rolling-version' as const
export const PAGE_CODE_ROLLING_WORKBENCH = 'rolling-workbench' as const

export const LEGACY_PAGE_CODE_ALIASES = {
  '1.1': PAGE_CODE_SALES_TARGET_MANAGEMENT,
  '3.1': PAGE_CODE_SALES_ROLLING_VERSION,
  '5.1': PAGE_CODE_ROLLING_WORKBENCH,
} as const

export const SUPPORTED_LAYOUT_PAGE_CODES = [
  PAGE_CODE_SALES_TARGET_MANAGEMENT,
  PAGE_CODE_SALES_ROLLING_VERSION,
  PAGE_CODE_ROLLING_WORKBENCH,
] as const

export type SupportedLayoutPageCode = (typeof SUPPORTED_LAYOUT_PAGE_CODES)[number]

interface ApiEnvelope<T> {
  code: number
  data: T
  msg: string
  success: boolean
}

export class PageSchemaRequestError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'PageSchemaRequestError'
    this.status = status
  }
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

function toErrorMessage(status: number, statusText: string, fallback: string) {
  return `Request failed: ${status} ${statusText || fallback}`
}

function resolvePageCode(pageCode: string): SupportedLayoutPageCode {
  const normalizedPageCode = pageCode.trim()
  if (SUPPORTED_LAYOUT_PAGE_CODES.some((code) => code === normalizedPageCode)) {
    return normalizedPageCode as SupportedLayoutPageCode
  }

  const alias = LEGACY_PAGE_CODE_ALIASES[normalizedPageCode as keyof typeof LEGACY_PAGE_CODE_ALIASES]
  if (alias) return alias

  throw new PageSchemaRequestError(404, `Unsupported page_code: ${pageCode}`)
}

export function isSupportedLayoutPageCode(pageCode: string): pageCode is SupportedLayoutPageCode {
  try {
    resolvePageCode(pageCode)
    return true
  } catch {
    return false
  }
}

export function assertSupportedLayoutPageCode(pageCode: string): asserts pageCode is SupportedLayoutPageCode {
  resolvePageCode(pageCode)
}

export function isPageSchemaRequestErrorStatus(error: unknown, status: number): error is PageSchemaRequestError {
  return error instanceof PageSchemaRequestError && error.status === status
}

async function requestJson<T>(path: string, query?: Record<string, string>): Promise<T> {
  const response = await fetch(buildUrl(path, query))
  if (!response.ok) {
    throw new PageSchemaRequestError(response.status, toErrorMessage(response.status, response.statusText, 'layout request failed'))
  }

  const payload = (await response.json()) as T | ApiEnvelope<T>
  if (isApiEnvelope(payload)) {
    if (!payload.success) {
      throw new PageSchemaRequestError(500, payload.msg || `Request failed with code ${payload.code}`)
    }
    return payload.data
  }

  return payload as T
}

export async function fetchPageSchemaLayout<T>(pageCode: string): Promise<T> {
  const normalizedPageCode = resolvePageCode(pageCode)
  return requestJson<T>('/page-schema/layout', { page_code: normalizedPageCode })
}
