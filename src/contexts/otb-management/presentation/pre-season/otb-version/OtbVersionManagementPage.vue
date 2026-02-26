<template>
  <section class="page">
    <header class="page-header">
      <h2>OTB版本管理</h2>
    </header>

    <div class="toolbar">
      <span class="toolbar-label">页面功能按钮：</span>
      <button class="link-btn" type="button" @click="isCreateOpen = true">创建版本</button>
      <button class="link-btn" type="button">查看详情</button>
      <button class="link-btn" type="button">提交审核</button>
      <button class="link-btn" type="button">确认</button>
      <button class="link-btn danger" type="button">删除</button>
      <button class="link-btn" type="button">导出</button>
    </div>

    <div class="table-card">
      <div v-if="isLoading" class="state">加载中...</div>
      <div v-else-if="isError" class="state error">加载失败，请稍后再试</div>
      <table v-else class="table">
        <thead>
          <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
            <th v-for="header in headerGroup.headers" :key="header.id">
              <span v-if="!header.isPlaceholder">
                <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in table.getRowModel().rows" :key="row.id">
            <td v-for="cell in row.getVisibleCells()" :key="cell.id">
              <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="isCreateOpen" class="modal-backdrop" @click="isCreateOpen = false">
      <div class="modal" @click.stop>
        <div class="modal-title">创建版本</div>
        <form class="modal-form">
          <label class="form-field">
            <span>版本属性</span>
            <select v-model="form.versionAttribute">
              <option value="内部版">内部版</option>
              <option value="发布版">发布版</option>
              <option value="滚动版">滚动版</option>
            </select>
          </label>
          <label class="form-field">
            <span>OTB_年季</span>
            <select v-model="form.otbSeason">
              <option v-for="item in otbSeasonOptions" :key="item" :value="item">{{ item }}</option>
            </select>
          </label>
          <label class="form-field">
            <span>渠道范围</span>
            <select v-model="form.scope" disabled>
              <option value="EC">EC</option>
            </select>
          </label>

          <template v-if="form.versionAttribute === '内部版'">
            <label class="form-field">
              <span>目标拆解版本选择</span>
              <select v-model="form.breakdownVersion">
                <option value="27_TG_BD_260301">27_TG_BD_260301</option>
                <option value="27_TG_BD_260302">27_TG_BD_260302</option>
              </select>
            </label>
            <label class="form-field">
              <span>参考年OTB滚动版本</span>
              <select v-model="form.referenceOtbRolling">
                <option value="26SS_OTB_ROL_260301">26SS_OTB_ROL_260301</option>
                <option value="26SS_OTB_ROL_260302">26SS_OTB_ROL_260302</option>
              </select>
            </label>
            <label class="form-field">
              <span>继承OTB版本人工参数</span>
              <select v-model="form.inheritOtbManual">
                <option value="无">无</option>
                <option value="26AW_OTB_内_3月_01">26AW_OTB_内_3月_01</option>
              </select>
            </label>
            <label v-if="isInternalAw" class="form-field">
              <span>当前年SS_OTB滚动版本</span>
              <select v-model="form.currentYearSsRolling">
                <option value="26SS_OTB_ROL_260301">26SS_OTB_ROL_260301</option>
                <option value="26SS_OTB_ROL_260302">26SS_OTB_ROL_260302</option>
              </select>
            </label>
          </template>

          <template v-if="form.versionAttribute === '发布版'">
            <label class="form-field">
              <span>目标版本选择（经营目标）</span>
              <select v-model="form.targetBusinessVersion">
                <option value="27_TG_M_260101">27_TG_M_260101</option>
                <option value="27_TG_M_260102">27_TG_M_260102</option>
              </select>
            </label>
            <label class="form-field">
              <span>选择OTB版本（季前-内部版）</span>
              <select v-model="form.preseasonInternalVersion">
                <option value="26SS_OTB_内_260301">26SS_OTB_内_260301</option>
                <option value="26SS_OTB_内_260302">26SS_OTB_内_260302</option>
              </select>
            </label>
          </template>

          <template v-if="form.versionAttribute === '滚动版'">
            <label class="form-field">
              <span>目标版本选择（渠道目标）</span>
              <select v-model="form.targetChannelVersion">
                <option value="27_TG_C_260101">27_TG_C_260101</option>
                <option value="27_TG_C_260102">27_TG_C_260102</option>
              </select>
            </label>
            <label class="form-field">
              <span>继承OTB_滚动版本选择</span>
              <select v-model="form.inheritRollingVersion">
                <option value="无">无</option>
                <option value="26SS_OTB_ROL_260301">26SS_OTB_ROL_260301</option>
                <option value="26SS_OTB_ROL_260302">26SS_OTB_ROL_260302</option>
              </select>
            </label>
          </template>
        </form>
        <div class="modal-actions">
          <button class="ghost-btn" type="button" @click="isCreateOpen = false">取消</button>
          <button class="primary-btn" type="button" @click="isCreateOpen = false">创建</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, h, reactive, ref } from 'vue'
import { createColumnHelper, FlexRender, getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import type { OtbVersionRow } from '../../../domain/pre-season/otb-version/types'
import { useOtbVersions } from '../../../application/pre-season/otb-version/use-otb-versions'

const isCreateOpen = ref(false)

const form = reactive({
  versionAttribute: '内部版',
  otbSeason: '26SS',
  scope: 'EC',
  breakdownVersion: '27_TG_BD_260301',
  referenceOtbRolling: '26SS_OTB_ROL_260301',
  inheritOtbManual: '无',
  currentYearSsRolling: '26SS_OTB_ROL_260301',
  targetBusinessVersion: '27_TG_M_260101',
  preseasonInternalVersion: '26SS_OTB_内_260301',
  targetChannelVersion: '27_TG_C_260101',
  inheritRollingVersion: '无',
})

const otbSeasonOptions = computed(() => {
  const baseYear = 26
  const seasons = []
  for (let i = 0; i < 3; i += 1) {
    const year = baseYear + i
    seasons.push(`${year}SS`, `${year}AW`)
  }
  return seasons
})

const isInternalAw = computed(() => form.versionAttribute === '内部版' && form.otbSeason.endsWith('AW'))

const { data, isLoading, isError } = useOtbVersions(
  computed(() => ({
    otbVersion: '',
    scope: '',
    otbType: '',
    versionAttribute: '',
    status: '',
  }))
)

const columnHelper = createColumnHelper<OtbVersionRow>()

const columns = [
  columnHelper.display({ id: 'index', header: '序号', cell: (info) => info.row.index + 1 }),
  columnHelper.accessor('otbVersion', { header: 'OTB_版本号' }),
  columnHelper.accessor('otbType', { header: 'OTB_类型' }),
  columnHelper.accessor('versionAttribute', { header: '版本属性' }),
  columnHelper.accessor('scope', { header: '渠道范围' }),
  columnHelper.accessor('targetVersion', { header: '引用目标版本' }),
  columnHelper.accessor('targetBreakdownVersion', { header: '引用目标拆解版本' }),
  columnHelper.accessor('referenceOtbVersion', { header: '引用OTB版本' }),
  columnHelper.accessor('targetSummary', {
    header: 'TARGET',
    cell: (info) => h('pre', { class: 'cell-pre' }, info.getValue()),
  }),
  columnHelper.accessor('otbSummary', {
    header: 'OTB',
    cell: (info) => h('pre', { class: 'cell-pre' }, info.getValue()),
  }),
  columnHelper.accessor('createdBy', { header: '版本创建人' }),
  columnHelper.accessor('createdAt', { header: '版本创建时间' }),
  columnHelper.accessor('updatedAt', { header: '版本最新修改时间' }),
  columnHelper.accessor('status', { header: '版本状态' }),
  columnHelper.display({
    id: 'actions',
    header: '操作',
    cell: () => h('span', { class: 'action-link' }, '查看详情'),
  }),
]

const table = useVueTable({
  get data() {
    return data.value ?? []
  },
  columns,
  getCoreRowModel: getCoreRowModel(),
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

.toolbar {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 20px;
  flex-wrap: wrap;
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

.link-btn.danger {
  color: #d33;
}

.table-card {
  border: 1px solid #c9d2e3;
  border-radius: 10px;
  padding: 16px;
  background: #f9fbff;
}

.table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
  font-size: 14px;
}

.table th,
.table td {
  border: 1px solid #1b1b1b;
  padding: 10px 8px;
  text-align: center;
}

.table th {
  background: #3f6ec6;
  color: #fff;
  font-weight: 700;
}

.cell-pre {
  margin: 0;
  white-space: pre-line;
  font-family: inherit;
}

.action-link {
  color: #2c5fd5;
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
  max-width: 560px;
  width: 100%;
  background: #fff;
  border-radius: 6px;
  padding: 20px 22px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 12px;
}

.modal-form {
  display: grid;
  gap: 16px;
  margin-bottom: 18px;
}

.form-field {
  display: grid;
  gap: 8px;
  font-weight: 600;
}

.form-field select {
  padding: 8px 10px;
  border: 1px solid #1b1b1b;
  background: #e9e9e9;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.ghost-btn {
  border: 1px solid #1b1b1b;
  background: #fff;
  padding: 8px 14px;
  border-radius: 4px;
}

.primary-btn {
  background: #1b1b1b;
  color: #fff;
  border: none;
  padding: 8px 14px;
  border-radius: 4px;
}
</style>
