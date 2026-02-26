import type { OtbVersionFilters, OtbVersionRow } from '../../../domain/pre-season/otb-version/types'

const mockRows: OtbVersionRow[] = [
  {
    id: '1',
    otbVersion: '27SS_OTB_260301_RE',
    otbType: '季前',
    versionAttribute: '发布版',
    scope: 'EC',
    targetVersion: '27_TG_M_260101',
    targetBreakdownVersion: '/',
    referenceOtbVersion: '27SS_OTB_260301',
    targetSummary: 'YEAR:\nH1:\nH2:',
    otbSummary: 'YEAR:\nSS:\nAW:',
    createdBy: 'XXX',
    createdAt: '2026-03-01 17:00',
    updatedAt: '2026-03-18 17:00',
    status: '已发布',
  },
  {
    id: '2',
    otbVersion: '27SS_OTB_260301',
    otbType: '季前',
    versionAttribute: '内部版',
    scope: 'EC',
    targetVersion: '27_TG_C_260101',
    targetBreakdownVersion: '27_TG_BD_260301',
    referenceOtbVersion: '26SS_OTB_ROL_260301',
    targetSummary: 'YEAR:\nH1:\nH2:',
    otbSummary: 'YEAR:\nSS:\nAW:',
    createdBy: '张三',
    createdAt: '2026-03-01 10:00',
    updatedAt: '2026-03-02 09:00',
    status: '草稿',
  },
  {
    id: '3',
    otbVersion: '27SS_OTB_ROL_TP_260301',
    otbType: '季中',
    versionAttribute: '滚动版',
    scope: 'EC',
    targetVersion: '27_TG_C_260101',
    targetBreakdownVersion: '/',
    referenceOtbVersion: '27SS_OTB_ROL_TP_260201',
    targetSummary: 'YEAR:\nH1:\nH2:',
    otbSummary: 'YEAR:\nSS:\nAW:',
    createdBy: '李四',
    createdAt: '2026-03-05 09:30',
    updatedAt: '2026-03-06 16:00',
    status: '已生效',
  },
]

export async function fetchOtbVersions(filters: OtbVersionFilters) {
  const filtered = mockRows.filter((row) => {
    if (filters.otbVersion && !row.otbVersion.includes(filters.otbVersion)) return false
    if (filters.scope && row.scope !== filters.scope) return false
    if (filters.otbType && row.otbType !== filters.otbType) return false
    if (filters.versionAttribute && row.versionAttribute !== filters.versionAttribute) return false
    if (filters.status && row.status !== filters.status) return false
    return true
  })

  return Promise.resolve(filtered)
}
