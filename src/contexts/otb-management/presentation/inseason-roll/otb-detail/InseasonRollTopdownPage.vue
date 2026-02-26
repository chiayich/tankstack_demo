<template>
  <section class="page">
    <header class="page-header">
      <h2>3.2 季中_OTB滚动 Topdown</h2>
    </header>

    <div class="filters">
      <div class="filters-label">筛选条件：</div>
      <div class="filters-fields">
        <label class="field">
          <span>OTB版本（单选）</span>
          <select v-model="filters.otbVersion">
            <option value="">请选择</option>
            <option value="26_OTB_250301">26_OTB_250301</option>
            <option value="26_OTB_250302">26_OTB_250302</option>
          </select>
        </label>
        <label class="field">
          <span>年份（多选）</span>
          <select v-model="filters.year" multiple class="multi-select">
            <option value="2026">2026</option>
            <option value="2025">2025</option>
          </select>
        </label>
        <label class="field">
          <span>GROUP（多选）</span>
          <select v-model="filters.group" multiple class="multi-select">
            <option value="BIG">BIG</option>
            <option value="APFC">APFC</option>
          </select>
        </label>
        <label class="field">
          <span>MODEL（多选）</span>
          <select v-model="filters.model" multiple class="multi-select">
            <option value="汇总">汇总</option>
            <option value="GEL-KAYANO">GEL-KAYANO</option>
          </select>
        </label>
        <label class="field">
          <span>细分品类（多选）</span>
          <select v-model="filters.category" multiple class="multi-select">
            <option value="汇总">汇总</option>
            <option value="跑步">跑步</option>
          </select>
        </label>
      </div>
    </div>

    <div class="toolbar">
      <span class="toolbar-label">页面功能按钮：</span>
      <button class="link-btn" type="button">导出</button>
      <button class="link-btn" type="button" @click="openSnapshot">更新数据</button>
      <button class="link-btn" type="button">重新计算</button>
      <button class="link-btn" type="button" :disabled="!hasSelection">锁定</button>
      <button class="link-btn" type="button" :disabled="!hasSelection">解锁</button>
    </div>

    <div class="update-time">数据更新时间：{{ formattedUpdatedAt }}</div>

    <div class="table-card">
      <div v-if="isLoading" class="state">加载中...</div>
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

    <div v-if="isSnapshotOpen" class="modal-backdrop" @click="closeSnapshot">
      <div class="modal" @click.stop>
        <div class="modal-title">数据快照生成中</div>
        <div class="modal-body">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
          </div>
          <div class="progress-text">{{ progress }}%</div>
        </div>
        <div class="modal-actions">
          <button class="primary-btn" type="button" @click="closeSnapshot">关闭</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, reactive, ref, watch } from 'vue'
import { createColumnHelper, FlexRender, getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import type { InseasonRollTopdownFilters, InseasonRollTopdownRow } from '../../../domain/inseason-roll/otb-detail/types'
import { useInseasonRollTopdown } from '../../../application/inseason-roll/otb-detail/use-inseason-roll-topdown'

const filters = reactive<InseasonRollTopdownFilters>({
  otbVersion: '',
  year: [],
  group: [],
  model: [],
  category: [],
})

const rowSelection = ref<Record<string, boolean>>({})
const isSnapshotOpen = ref(false)
const progress = ref(0)

const { data, isLoading, isError } = useInseasonRollTopdown(computed(() => ({ ...filters })))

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

const columnHelper = createColumnHelper<InseasonRollTopdownRow>()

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
    meta: { headerClass: 'header-basic', cellClass: 'cell-center' },
  }),
  columnHelper.accessor('status', { header: '状态', meta: { headerClass: 'header-basic', cellClass: 'cell-center' } }),
  columnHelper.accessor('year', { header: '年份', meta: { headerClass: 'header-basic', cellClass: 'cell-center' } }),
  columnHelper.accessor('group', { header: 'GROUP', meta: { headerClass: 'header-basic', cellClass: 'cell-center' } }),
  columnHelper.accessor('model', { header: 'MODEL', meta: { headerClass: 'header-basic', cellClass: 'cell-center' } }),
  columnHelper.accessor('category', { header: '细分品类', meta: { headerClass: 'header-basic', cellClass: 'cell-center' } }),
  columnHelper.group({
    id: 'yr-ttl',
    header: 'YR TTL',
    meta: { headerClass: 'header-group' },
    columns: [
      columnHelper.accessor('yrTtlNetSales', { header: 'NET SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlPaidSales', { header: 'PAID SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlRtlSales', { header: 'RTL SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlSleasQty', { header: 'SLEAS QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlNetVsLy', { header: 'NET vs. LY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlDisc', { header: 'DISC', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlStByAmt', { header: 'ST% by AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlOrderQty', { header: 'ORDER QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlOrderAmt', { header: 'ORDER AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlOrderVsLy', { header: 'ORDER vs. LY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlBegInvQty', { header: 'BEG INV QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlBegInvAmt', { header: 'BEG INV AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlBegInvVsLy', { header: 'BEG INV vs. LY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlEndInvQty', { header: 'END INV QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlEndInvAmt', { header: 'END INV AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlAvgSalesQty', { header: 'AVG. SALES QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlAvgSalesAmt', { header: 'AVG. SALES AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yrTtlTurnover', { header: 'T/O (12.31)', meta: { headerClass: 'header-sub' } }),
    ],
  }),
  columnHelper.group({
    id: 'h1-all',
    header: 'H1-ALL SEASON-汇总',
    meta: { headerClass: 'header-group' },
    columns: [
      columnHelper.accessor('h1AllNetSales', { header: 'NET SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllPaidSales', { header: 'PAID SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllRtlSales', { header: 'RTL SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllSalesQty', { header: 'SALES QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllNetVsLy', { header: 'NET vs. LY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllNetSobModel', { header: 'NET SOB (model)', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllNetSobTtl', { header: 'NET SOB (TTL)', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllDisc', { header: 'DISC', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllStByAmt', { header: 'ST% by AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllAvgRp', { header: 'AVG. RP (RTL)', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllBegInvQty', { header: 'BEG INV QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllBegInvAmt', { header: 'BEG INV AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllEndInvQty', { header: 'END INV QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllEndInvAmt', { header: 'END INV AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllAvgSalesQty', { header: 'H1 AVG. SALES QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllAvgSalesAmt', { header: 'H1 AVG. SALES AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1AllTurnover', { header: 'T/O (6.30)', meta: { headerClass: 'header-sub' } }),
    ],
  }),
  columnHelper.group({
    id: 'h1-in',
    header: 'H1-IN SEASON-汇总',
    meta: { headerClass: 'header-group' },
    columns: [
      columnHelper.accessor('h1InNetSales', { header: 'NET SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InPaidSales', { header: 'PAID SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InRtlSales', { header: 'RTL SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InSalesQty', { header: 'SALES QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InDisc', { header: 'DISC', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InStByAmt', { header: 'ST% by AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InStByAmtManual', { header: 'ST% by AMT-人工', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InSeasonPct', { header: 'IN SEASON% (NET)', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InOrderQty', { header: 'ORDER QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InOrderAmt', { header: 'ORDER AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InOrderVsLy', { header: 'ORDER vs. LY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InOrderAmtPre', { header: 'ORDER AMT-季前', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1InOrderAmtRemain', { header: 'ORDER AMT-剩余', meta: { headerClass: 'header-sub' } }),
    ],
  }),
  columnHelper.group({
    id: 'h1-pre',
    header: 'H1-PRE SEASON-汇总',
    meta: { headerClass: 'header-group' },
    columns: [
      columnHelper.accessor('h1PreNetSales', { header: 'NET SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1PrePaidSales', { header: 'PAID SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1PreRtlSales', { header: 'RTL SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1PreSalesQty', { header: 'SALES QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1PreDisc', { header: 'DISC', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1PreSeasonPct', { header: 'PRE SEASON% (NET)', meta: { headerClass: 'header-sub' } }),
    ],
  }),
  columnHelper.group({
    id: 'h1-off',
    header: 'H1-OFF SEASON-汇总',
    meta: { headerClass: 'header-group' },
    columns: [
      columnHelper.accessor('h1OffNetSales', { header: 'NET SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1OffPaidSales', { header: 'PAID SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1OffRtlSales', { header: 'RTL SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1OffSalesQty', { header: 'SALES QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1OffDisc', { header: 'DISC', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1OffStByAmt', { header: 'ST% by AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1OffBegInvQty', { header: 'BEG INV QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1OffBegInvAmt', { header: 'BEG INV AMT', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1OffEndInvQty', { header: 'END INV QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('h1OffEndInvAmt', { header: 'END INV AMT', meta: { headerClass: 'header-sub' } }),
    ],
  }),
]

const table = useVueTable({
  get data() {
    return data.value?.rows ?? []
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

const formattedUpdatedAt = computed(() => {
  const updatedAt = data.value?.updatedAt ?? ''
  const format = data.value?.updatedAtFormat ?? 'YYYY-MM-DD'
  if (!updatedAt) return '-'
  if (format === 'YYYY-MM-DD') return updatedAt.slice(0, 10)
  return updatedAt
})

function openSnapshot() {
  progress.value = 0
  isSnapshotOpen.value = true
}

function closeSnapshot() {
  isSnapshotOpen.value = false
}

watch(isSnapshotOpen, (open) => {
  if (!open) return
  const timer = setInterval(() => {
    progress.value = Math.min(progress.value + 10, 100)
    if (progress.value >= 100) {
      clearInterval(timer)
    }
  }, 200)
})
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
  min-width: 200px;
}

.field input,
.field select {
  padding: 6px 10px;
  border: 1px solid #c7c7c7;
  border-radius: 6px;
  min-width: 160px;
}

.multi-select {
  min-height: 84px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 20px;
  margin: 8px 0 16px;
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

.update-time {
  font-weight: 600;
  margin-bottom: 12px;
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
  min-width: 1600px;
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

.header-basic {
  background: #f2f2f2;
  font-weight: 700;
}

.header-group {
  background: #d9e1f2;
  font-weight: 700;
}

.header-sub {
  background: #eef2fa;
  font-weight: 600;
}

.cell-center {
  text-align: center;
}

.state {
  padding: 20px 12px;
  text-align: center;
  font-weight: 600;
}

.state.error {
  color: #c03030;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.modal {
  width: 360px;
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);
}

.modal-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 12px;
}

.modal-body {
  margin-bottom: 14px;
}

.progress-bar {
  height: 10px;
  background: #e7e9f0;
  border-radius: 6px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #3f6ec6;
  transition: width 0.2s ease;
}

.progress-text {
  margin-top: 8px;
  text-align: right;
  font-weight: 600;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
}

.primary-btn {
  background: #1b1b1b;
  color: #fff;
  border: none;
  padding: 8px 14px;
  border-radius: 4px;
  cursor: pointer;
}
</style>
