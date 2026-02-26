export interface TargetBreakdownDetailRow {
  id: string
  dataMetric: string
  channel: string
  group: string
  model: string
  yr25H1: string
  yr25Q1: string
  yr25Q2: string
  yr25H2: string
  yr25Q3: string
  yr25Q4: string
  yr25Total: string
  yr26H1: string
  yr26Q1: string
  yr26Q2: string
  yr26H2: string
  yr26Q3: string
  yr26Q4: string
  yr26Total: string
  yr27H1: string
  yr27H2: string
  yr27Total: string
  status: string
}

export interface TargetBreakdownDetailFilters {
  targetVersion: string
  scope: string
  channel: string
  group: string
  model: string
  referenceOtbVersion: string
}
