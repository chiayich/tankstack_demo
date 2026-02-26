import type { SalesTargetLayout } from '../../domain/sales-target-management/layout-types'
import { fetchPageSchemaLayout } from '../../../../shared/infrastructure/page-schema/layout-gateway'

interface SalesTargetLayoutResponseApi {
  page_code: string
  page_name: string
  layout_version?: string
  layout_tree?: unknown
}

export async function fetchSalesTargetLayout(pageCode: string): Promise<SalesTargetLayout> {
  const response = await fetchPageSchemaLayout<SalesTargetLayoutResponseApi>(pageCode)

  return {
    pageCode: response.page_code,
    pageName: response.page_name,
    layoutVersion: response.layout_version,
    layoutTree: response.layout_tree,
  }
}
