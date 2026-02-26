<template>
  <section class="page">
    <header class="page-header">
      <h2>3.1 季中_目标滚动对比</h2>
    </header>

    <div class="filters">
      <div class="filters-label">筛选条件：</div>
      <div class="filters-fields">
        <label class="field">
          <span>年份</span>
          <select v-model="filters.year">
            <option value="2026">2026</option>
            <option value="2025">2025</option>
          </select>
        </label>
        <label class="field">
          <span>OTB版本</span>
          <select v-model="filters.otbVersion">
            <option value="">请选择</option>
            <option v-for="item in otbVersionOptions" :key="item" :value="item">{{ item }}</option>
          </select>
        </label>
      </div>
    </div>

    <div class="toolbar">
      <span class="toolbar-label">页面功能：</span>
      <button class="link-btn" type="button" @click="openSnapshot">更新数据</button>
      <button class="link-btn" type="button" @click="openSnapshot">选择OTB版本</button>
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
import { computed, reactive, ref, watch } from 'vue'
import { createColumnHelper, FlexRender, getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import type { InseasonRollCompareFilters, InseasonRollCompareRow } from '../../../domain/inseason-roll/goal-roll/types'
import { useInseasonRollCompare } from '../../../application/inseason-roll/goal-roll/use-inseason-roll-compare'

const filters = reactive<InseasonRollCompareFilters>({
  year: '2026',
  otbVersion: '',
})

const { data, isLoading, isError } = useInseasonRollCompare(computed(() => ({ ...filters })))

const isSnapshotOpen = ref(false)
const progress = ref(0)

const columnHelper = createColumnHelper<InseasonRollCompareRow>()

const columns = [
  columnHelper.accessor('source', { header: '', meta: { headerClass: 'header-basic', cellClass: 'cell-basic' } }),
  columnHelper.accessor('category', { header: '类别', meta: { headerClass: 'header-basic', cellClass: 'cell-basic' } }),
  columnHelper.accessor('targetVersion', { header: '目标_版本', meta: { headerClass: 'header-basic', cellClass: 'cell-basic' } }),
  columnHelper.accessor('year', { header: '年份', meta: { headerClass: 'header-basic', cellClass: 'cell-basic' } }),
  columnHelper.group({
    id: 'actual',
    header: '实际已发生',
    meta: { headerClass: 'header-group' },
    columns: [
      columnHelper.accessor('actualNetSales', { header: 'NET SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('actualPaidSales', { header: 'PAID SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('actualRtlSales', { header: 'RTL SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('actualSleasQty', { header: 'SLEAS QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('actualNetSob', { header: 'NET SOB (TTL)', meta: { headerClass: 'header-sub' } }),
    ],
  }),
  columnHelper.group({
    id: 'remaining',
    header: '剩余预测',
    meta: { headerClass: 'header-group' },
    columns: [
      columnHelper.accessor('remainingNetSales', { header: 'NET SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('remainingPaidSales', { header: 'PAID SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('remainingRtlSales', { header: 'RTL SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('remainingSleasQty', { header: 'SLEAS QTY', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('remainingNetSob', { header: 'NET SOB (TTL)', meta: { headerClass: 'header-sub' } }),
    ],
  }),
  columnHelper.group({
    id: 'year',
    header: 'YEAR',
    meta: { headerClass: 'header-group' },
    columns: [
      columnHelper.accessor('yearNetSales', { header: 'NET SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yearPaidSales', { header: 'PAID SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yearRtlSales', { header: 'RTL SALES', meta: { headerClass: 'header-sub' } }),
      columnHelper.accessor('yearSleasQty', { header: 'SLEAS QTY', meta: { headerClass: 'header-sub' } }),
    ],
  }),
  columnHelper.accessor('action', { header: '操作', meta: { headerClass: 'header-basic', cellClass: 'cell-action' } }),
]

const table = useVueTable({
  get data() {
    return data.value?.rows ?? []
  },
  columns,
  getCoreRowModel: getCoreRowModel(),
})

const otbVersionOptions = computed(() => {
  const rows = data.value?.rows ?? []
  return Array.from(new Set(rows.map((row) => row.otbVersion).filter(Boolean)))
})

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
  align-items: center;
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

.field input,
.field select {
  padding: 6px 10px;
  border: 1px solid #c7c7c7;
  border-radius: 6px;
  min-width: 160px;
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
  min-width: 1200px;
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

.cell-basic {
  background: #fff;
}

.cell-action {
  color: #2c5fd5;
  text-decoration: underline;
  cursor: pointer;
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
