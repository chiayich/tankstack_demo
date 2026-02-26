import type { InseasonRollCompareFilters, InseasonRollCompareResponse, InseasonRollCompareRow } from '../../../domain/inseason-roll/goal-roll/types'

const mockRows: InseasonRollCompareRow[] = [
  {
    id: 'topdown',
    source: '',
    category: 'Top-down预估',
    targetVersion: '26_TG_C_250101',
    otbVersion: '26_OTB_250301',
    year: 2026,
    actualNetSales: 'PAIDSALES/1.13',
    actualPaidSales: 'POS（按自然年月统计）',
    actualRtlSales: 'POS（按自然年月统计）',
    actualSleasQty: 'POS（按自然年月统计）',
    actualNetSob: '实际发生NETSALES/全年NETSALES',
    remainingNetSales: '全年NETSALES-实际发生NETSALES',
    remainingPaidSales: '全年NETSALES-实际发生NETSALES',
    remainingRtlSales: '全年NETSALES-实际发生NETSALES',
    remainingSleasQty: '全年NETSALES-实际发生NETSALES',
    remainingNetSob: '剩余NETSALES/全年NETSALES',
    yearNetSales: '实际+剩余预测',
    yearPaidSales: '实际+剩余预测',
    yearRtlSales: '实际+剩余预测',
    yearSleasQty: '实际+剩余预测',
    action: '查看OTB详情',
  },
  {
    id: 'bottomup',
    source: '自动跑',
    category: 'Bottom-up预估',
    targetVersion: '/',
    otbVersion: '26_OTB_250301',
    year: 2026,
    actualNetSales: '同上',
    actualPaidSales: '同上',
    actualRtlSales: '同上',
    actualSleasQty: '同上',
    actualNetSob: '同上',
    remainingNetSales: '（近90天实际销售/去年同期90天销售）*未发生时间段的去年同期销售*（当前计算节点期初库存/历史同期期初库存）',
    remainingPaidSales: '',
    remainingRtlSales: '',
    remainingSleasQty: '',
    remainingNetSob: '同上',
    yearNetSales: '同上',
    yearPaidSales: '同上',
    yearRtlSales: '同上',
    yearSleasQty: '同上',
    action: '查看OTB详情',
  },
  {
    id: 'diff',
    source: '',
    category: '差异对比',
    targetVersion: '/',
    otbVersion: '26_OTB_250301',
    year: 2026,
    actualNetSales: '/',
    actualPaidSales: '/',
    actualRtlSales: '/',
    actualSleasQty: '/',
    actualNetSob: '/',
    remainingNetSales: 'topdown-bottomup',
    remainingPaidSales: 'topdown-bottomup',
    remainingRtlSales: 'topdown-bottomup',
    remainingSleasQty: 'topdown-bottomup',
    remainingNetSob: 'topdown-bottomup',
    yearNetSales: 'topdown-bottomup',
    yearPaidSales: 'topdown-bottomup',
    yearRtlSales: 'topdown-bottomup',
    yearSleasQty: 'topdown-bottomup',
    action: '/',
  },
]

export async function fetchInseasonRollCompare(filters: InseasonRollCompareFilters): Promise<InseasonRollCompareResponse> {
  const filtered = mockRows.filter((row) => {
    if (filters.year && String(row.year) !== filters.year) return false
    if (filters.otbVersion && row.otbVersion !== filters.otbVersion) return false
    return true
  })

  return Promise.resolve({
    updatedAt: '2026-03-01 12:00:00',
    updatedAtFormat: 'YYYY-MM-DD',
    rows: filtered,
  })
}
