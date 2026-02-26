export interface InseasonRollTopdownRow {
  id: string
  status: '冻结' | '锁定'
  year: number
  group: string
  model: string
  category: string
  yrTtlNetSales: string
  yrTtlPaidSales: string
  yrTtlRtlSales: string
  yrTtlSleasQty: string
  yrTtlNetVsLy: string
  yrTtlDisc: string
  yrTtlStByAmt: string
  yrTtlOrderQty: string
  yrTtlOrderAmt: string
  yrTtlOrderVsLy: string
  yrTtlBegInvQty: string
  yrTtlBegInvAmt: string
  yrTtlBegInvVsLy: string
  yrTtlEndInvQty: string
  yrTtlEndInvAmt: string
  yrTtlAvgSalesQty: string
  yrTtlAvgSalesAmt: string
  yrTtlTurnover: string
  h1AllNetSales: string
  h1AllPaidSales: string
  h1AllRtlSales: string
  h1AllSalesQty: string
  h1AllNetVsLy: string
  h1AllNetSobModel: string
  h1AllNetSobTtl: string
  h1AllDisc: string
  h1AllStByAmt: string
  h1AllAvgRp: string
  h1AllBegInvQty: string
  h1AllBegInvAmt: string
  h1AllEndInvQty: string
  h1AllEndInvAmt: string
  h1AllAvgSalesQty: string
  h1AllAvgSalesAmt: string
  h1AllTurnover: string
  h1InNetSales: string
  h1InPaidSales: string
  h1InRtlSales: string
  h1InSalesQty: string
  h1InDisc: string
  h1InStByAmt: string
  h1InStByAmtManual: string
  h1InSeasonPct: string
  h1InOrderQty: string
  h1InOrderAmt: string
  h1InOrderVsLy: string
  h1InOrderAmtPre: string
  h1InOrderAmtRemain: string
  h1PreNetSales: string
  h1PrePaidSales: string
  h1PreRtlSales: string
  h1PreSalesQty: string
  h1PreDisc: string
  h1PreSeasonPct: string
  h1OffNetSales: string
  h1OffPaidSales: string
  h1OffRtlSales: string
  h1OffSalesQty: string
  h1OffDisc: string
  h1OffStByAmt: string
  h1OffBegInvQty: string
  h1OffBegInvAmt: string
  h1OffEndInvQty: string
  h1OffEndInvAmt: string
}

export interface InseasonRollTopdownFilters {
  otbVersion: string
  year: string[]
  group: string[]
  model: string[]
  category: string[]
}

export interface InseasonRollTopdownResponse {
  updatedAt: string
  updatedAtFormat: string
  rows: InseasonRollTopdownRow[]
}
