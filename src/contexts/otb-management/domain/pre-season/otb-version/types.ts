export type OTBType = '季前' | '季中'
export type VersionAttribute = '内部版' | '发布版' | '滚动版'

export interface OtbVersionRow {
  id: string
  otbVersion: string
  otbType: OTBType
  versionAttribute: VersionAttribute
  scope: string
  targetVersion: string
  targetBreakdownVersion: string
  referenceOtbVersion: string
  targetSummary: string
  otbSummary: string
  createdBy: string
  createdAt: string
  updatedAt: string
  status: string
}

export interface OtbVersionFilters {
  otbVersion: string
  scope: string
  otbType: '' | OTBType
  versionAttribute: '' | VersionAttribute
  status: string
}
