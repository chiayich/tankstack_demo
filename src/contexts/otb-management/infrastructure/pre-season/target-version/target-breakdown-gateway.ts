import type { TargetBreakdownVersion } from '../../../domain/pre-season/target-version/types'

const mockVersions: TargetBreakdownVersion[] = [
  {
    id: '1',
    versionName: '27_TG_BD_260301',
    targetYear: 2027,
    referenceTargetVersion: '27_TG_C_260101',
    scope: 'EC',
    referenceOtbVersion: '26SS_OTB_ROL_TP_260301',
    yearTarget: 1394,
    h1Target: 770,
    h2Target: 624,
    createdBy: 'XXX',
    createdAt: '3/1/26 17:00',
    updatedAt: '3/18/26 17:00',
  },
  {
    id: '2',
    versionName: '27_TG_BD_260302',
    targetYear: 2027,
    referenceTargetVersion: '27_TG_C_260102',
    scope: 'EC',
    referenceOtbVersion: '26SS_OTB_ROL_TP_260302',
    yearTarget: 1400,
    h1Target: 770,
    h2Target: 630,
    createdBy: 'XXX',
    createdAt: '3/1/26 17:00',
    updatedAt: '3/18/26 17:00',
  },
]

export async function fetchTargetBreakdownVersions() {
  return Promise.resolve(mockVersions)
}
