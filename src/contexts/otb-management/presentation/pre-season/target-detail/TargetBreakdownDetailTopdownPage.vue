<template>
  <section class="page">
    <header class="page-header">
      <h2>2.1 目标拆解详情 Topdown</h2>
    </header>

    <div class="filters">
      <div class="filters-label">筛选条件：</div>
      <div class="filters-fields">
        <label class="field required">
          <span>目标拆解版本</span>
          <select v-model="filters.targetVersion">
            <option value="">请选择</option>
            <option value="27_TG_BD_260301">27_TG_BD_260301</option>
            <option value="27_TG_BD_260302">27_TG_BD_260302</option>
          </select>
        </label>
        <label class="field">
          <span>渠道范围</span>
          <select v-model="filters.scope">
            <option value="">全部</option>
            <option value="EC">EC</option>
            <option value="ALL">ALL</option>
          </select>
        </label>
        <label class="field">
          <span>CHANNEL</span>
          <input v-model="filters.channel" placeholder="默认空" />
        </label>
        <label class="field">
          <span>GROUP</span>
          <input v-model="filters.group" placeholder="默认空" />
        </label>
        <label class="field">
          <span>MODEL</span>
          <input v-model="filters.model" placeholder="默认空" />
        </label>
        <label class="field">
          <span>参考年季中OTB滚动版本</span>
          <select v-model="filters.referenceOtbVersion">
            <option value="">默认空</option>
            <option value="26SS_OTB_ROL_TP_260301">26SS_OTB_ROL_TP_260301</option>
            <option value="26SS_OTB_ROL_TP_260302">26SS_OTB_ROL_TP_260302</option>
          </select>
        </label>
      </div>
      <div v-if="!filters.targetVersion" class="filters-tip">目标拆解版本为必选项</div>
    </div>

    <div class="toolbar">
      <span class="toolbar-label">页面功能按钮：</span>
      <button class="link-btn" type="button" :disabled="!hasSelection">冻结</button>
      <button class="link-btn" type="button" :disabled="!hasSelection">解冻</button>
      <button class="link-btn" type="button" :disabled="!hasSelection">导出</button>
    </div>

    <div class="table-card">
      <div v-if="!filters.targetVersion" class="state">请选择目标拆解版本后查看数据</div>
      <div v-else-if="isLoading" class="state">加载中...</div>
      <div v-else-if="isError" class="state error">加载失败，请稍后再试</div>
      <table v-else class="table">
        <thead>
          <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
            <th
              v-for="header in headerGroup.headers"
              :key="header.id"
              :colspan="header.colSpan"
              :class="['table-header', header.column.columnDef.meta?.headerClass]"
            >
              <span v-if="!header.isPlaceholder">
                <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in table.getRowModel().rows" :key="row.id">
            <td v-for="cell in row.getVisibleCells()" :key="cell.id" :class="cell.column.columnDef.meta?.cellClass">
              <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, reactive, ref } from 'vue'
import { createColumnHelper, FlexRender, getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import type { TargetBreakdownDetailFilters, TargetBreakdownDetailRow } from '../../../domain/pre-season/target-detail/types'
import { useTargetBreakdownDetailTopdown } from '../../../application/pre-season/target-detail/use-target-breakdown-detail-topdown'

const filters = reactive<TargetBreakdownDetailFilters>({
  targetVersion: '',
  scope: '',
  channel: '',
  group: '',
  model: '',
  referenceOtbVersion: '',
})

const rowSelection = ref<Record<string, boolean>>({})

const { data, isLoading, isError } = useTargetBreakdownDetailTopdown(computed(() => ({ ...filters })))

const IndeterminateCheckbox = defineComponent({
  props: {
    checked: { type: Boolean, default: false },
    indeterminate: { type: Boolean, default: false },
    onChange: { type: Function, required: true },
  },
  setup(props) {
    return () =>
      h('input', {
        type: 'checkbox',
        checked: props.checked,
        onChange: props.onChange,
        ref: (el: HTMLInputElement | null) => {
          if (el) el.indeterminate = props.indeterminate
        },
      })
  },
})

const columnHelper = createColumnHelper<TargetBreakdownDetailRow>()

const columns = [
  columnHelper.display({
    id: 'select',
    header: ({ table }) =>
      h(IndeterminateCheckbox, {
        checked: table.getIsAllRowsSelected(),
        indeterminate: table.getIsSomeRowsSelected(),
        onChange: table.getToggleAllRowsSelectedHandler(),
      }),
    cell: ({ row }) =>
      h(IndeterminateCheckbox, {
        checked: row.getIsSelected(),
        indeterminate: row.getIsSomeSelected(),
        onChange: row.getToggleSelectedHandler(),
      }),
    meta: { headerClass: 'header-metric', cellClass: 'cell-center' },
  }),
  columnHelper.accessor('dataMetric', {
    header: '数据指标',
    cell: ({ row }) =>
      h('div', { class: ['metric-tag', metricClass(row.original.dataMetric)] }, row.original.dataMetric),
    meta: { headerClass: 'header-metric', cellClass: 'cell-metric' },
  }),
  columnHelper.accessor('channel', {
    header: 'CHANNEL',
    meta: { headerClass: 'header-metric', cellClass: 'cell-center' },
  }),
  columnHelper.accessor('group', {
    header: 'GROUP',
    meta: { headerClass: 'header-metric', cellClass: 'cell-center' },
  }),
  columnHelper.accessor('model', {
    header: 'MODEL',
    meta: { headerClass: 'header-metric', cellClass: 'cell-center' },
  }),
  columnHelper.group({
    id: 'yr25',
    header: 'YR25',
    meta: { headerClass: 'header-group-blue' },
    columns: [
      columnHelper.accessor('yr25H1', { header: 'H1', meta: { headerClass: 'header-blue' } }),
      columnHelper.accessor('yr25Q1', { header: 'Q1', meta: { headerClass: 'header-blue' } }),
      columnHelper.accessor('yr25Q2', { header: 'Q2', meta: { headerClass: 'header-blue' } }),
      columnHelper.accessor('yr25H2', { header: 'H2', meta: { headerClass: 'header-blue' } }),
      columnHelper.accessor('yr25Q3', { header: 'Q3', meta: { headerClass: 'header-blue' } }),
      columnHelper.accessor('yr25Q4', { header: 'Q4', meta: { headerClass: 'header-blue' } }),
      columnHelper.accessor('yr25Total', { header: 'YR25', meta: { headerClass: 'header-blue' } }),
    ],
  }),
  columnHelper.group({
    id: 'yr26',
    header: 'YR26',
    meta: { headerClass: 'header-group-orange' },
    columns: [
      columnHelper.accessor('yr26H1', { header: 'H1', meta: { headerClass: 'header-orange' } }),
      columnHelper.accessor('yr26Q1', { header: 'Q1', meta: { headerClass: 'header-orange' } }),
      columnHelper.accessor('yr26Q2', { header: 'Q2', meta: { headerClass: 'header-orange' } }),
      columnHelper.accessor('yr26H2', { header: 'H2', meta: { headerClass: 'header-orange' } }),
      columnHelper.accessor('yr26Q3', { header: 'Q3', meta: { headerClass: 'header-orange' } }),
      columnHelper.accessor('yr26Q4', { header: 'Q4', meta: { headerClass: 'header-orange' } }),
      columnHelper.accessor('yr26Total', { header: 'YR26', meta: { headerClass: 'header-orange' } }),
    ],
  }),
  columnHelper.group({
    id: 'yr27',
    header: 'YR27',
    meta: { headerClass: 'header-group-red' },
    columns: [
      columnHelper.accessor('yr27H1', { header: 'H1', meta: { headerClass: 'header-red' } }),
      columnHelper.accessor('yr27H2', { header: 'H2', meta: { headerClass: 'header-red' } }),
      columnHelper.accessor('yr27Total', { header: 'YR27', meta: { headerClass: 'header-red' } }),
    ],
  }),
  columnHelper.accessor('status', { header: '状态', meta: { headerClass: 'header-status', cellClass: 'cell-status' } }),
]

const table = useVueTable({
  get data() {
    return data.value ?? []
  },
  columns,
  state: {
    get rowSelection() {
      return rowSelection.value
    },
  },
  onRowSelectionChange: (updater) => {
    rowSelection.value = typeof updater === 'function' ? updater(rowSelection.value) : updater
  },
  enableRowSelection: true,
  getCoreRowModel: getCoreRowModel(),
})

const hasSelection = computed(() => table.getSelectedRowModel().rows.length > 0)

function metricClass(metric: string) {
  if (metric.includes('销售目标')) return 'metric-orange'
  if (metric.includes('销售占比-人工')) return 'metric-yellow'
  if (metric.includes('销售占比-系统')) return 'metric-blue'
  if (metric.includes('同比增长')) return 'metric-gold'
  if (metric.includes('YTD')) return 'metric-gold'
  return 'metric-default'
}
</script>

<style scoped>
.page {
  padding: 32px 40px 48px;
  color: #1a1a1a;
}

.page-header h2 {
  margin: 0 0 18px;
  font-size: 20px;
}

.filters {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 12px;
  margin-bottom: 18px;
  align-items: start;
}

.filters-label {
  font-weight: 600;
}

.filters-fields {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 24px;
}

.field {
  display: grid;
  gap: 6px;
  font-weight: 600;
  min-width: 180px;
}

.field.required span::after {
  content: '*';
  color: #d33;
  margin-left: 4px;
}

.field input,
.field select {
  padding: 6px 10px;
  border: 1px solid #c7c7c7;
  border-radius: 6px;
  min-width: 160px;
}

.filters-tip {
  color: #d33;
  font-weight: 600;
  grid-column: 2 / -1;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 20px;
  margin: 8px 0 18px;
}

.toolbar-label {
  font-weight: 600;
}

.link-btn {
  border: none;
  background: none;
  color: #2c5fd5;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
}

.link-btn:disabled {
  color: #9aa4b2;
  cursor: not-allowed;
  text-decoration: none;
}

.table-card {
  border: 1px solid #c9d2e3;
  border-radius: 10px;
  padding: 12px;
  background: #f9fbff;
  overflow-x: auto;
}

.table {
  width: 100%;
  min-width: 1400px;
  border-collapse: collapse;
  background: #fff;
  font-size: 12px;
}

.table th,
.table td {
  border: 1px solid #1b1b1b;
  padding: 6px 8px;
  text-align: center;
  white-space: nowrap;
}

.table-header {
  font-weight: 700;
}

.header-metric {
  background: #000;
  color: #fff;
}

.header-group-blue {
  background: #2d4f8a;
  color: #fff;
}

.header-blue {
  background: #355ca1;
  color: #fff;
}

.header-group-orange {
  background: #d8771f;
  color: #fff;
}

.header-orange {
  background: #e1852f;
  color: #fff;
}

.header-group-red {
  background: #c83a49;
  color: #fff;
}

.header-red {
  background: #d64c59;
  color: #fff;
}

.header-status {
  background: #e25466;
  color: #fff;
}

.cell-metric {
  font-weight: 700;
}

.cell-center {
  text-align: center;
}

.cell-status {
  font-weight: 600;
}

.metric-tag {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px 4px;
  color: #fff;
  font-weight: 700;
}

.metric-orange {
  background: #e07c2b;
}

.metric-yellow {
  background: #f3e400;
  color: #1b1b1b;
}

.metric-blue {
  background: #6a89c7;
}

.metric-gold {
  background: #e6b000;
}

.metric-default {
  background: #999;
}

.state {
  padding: 20px 12px;
  text-align: center;
  font-weight: 600;
}

.state.error {
  color: #c03030;
}
</style>
