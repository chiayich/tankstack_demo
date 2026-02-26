export interface InseasonRollCompareRow {
  id: string
  source: string
  category: string
  targetVersion: string
  otbVersion: string
  year: number
  actualNetSales: string
  actualPaidSales: string
  actualRtlSales: string
  actualSleasQty: string
  actualNetSob: string
  remainingNetSales: string
  remainingPaidSales: string
  remainingRtlSales: string
  remainingSleasQty: string
  remainingNetSob: string
  yearNetSales: string
  yearPaidSales: string
  yearRtlSales: string
  yearSleasQty: string
  action: string
}

export interface InseasonRollCompareFilters {
  year: string
  otbVersion: string
}

export interface InseasonRollCompareResponse {
  updatedAt: string
  updatedAtFormat: string
  rows: InseasonRollCompareRow[]
}
