export type SalesTargetType = '经营' | '渠道'
export type SalesTargetStatus = '草稿' | '已发布' | '已归档'
export type SalesTargetScope = 'EC' | 'ALL'

export interface SalesTargetVersion {
  id: string
  versionName: string
  year: number
  targetType: SalesTargetType
  scope: SalesTargetScope
  status: SalesTargetStatus
  source: '人工导入' | '系统生成'
  fullYearTarget: number
  h1Target: number
  h2Target: number
  importedAt: string
  updatedAt: string
  createdBy: string
}

export interface SalesTargetFilters {
  version: string
  year: string
  type: string
  status: string
  scope: string
  createdBy: string
}

export interface CreateSalesTargetVersionPayload {
  year: number
  targetType: SalesTargetType
  scope: SalesTargetScope
  fullYearTarget: number
  h1Target: number
  h2Target: number
  createdBy: string
}

export interface SalesTargetDownloadResult {
  fileName: string
  downloadUrl?: string
}

export interface SalesTargetImportResult {
  importedCount: number
  failedCount: number
  message: string
}
