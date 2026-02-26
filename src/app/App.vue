<template>
  <MainLayout :active-id="activeId" @select="activeId = $event">
    <component :is="activeView" />
  </MainLayout>
</template>

<script setup lang="ts">
import { computed, h, ref } from 'vue'
import MainLayout from './layouts/MainLayout.vue'
import SalesTargetManagementView from './views/goal-management/sales-target-management/IndexView.vue'
import TargetBreakdownVersionView from './views/otb-management/pre-season/target-version/IndexView.vue'
import TargetBreakdownDetailTopdownView from './views/otb-management/pre-season/target-detail/IndexView.vue'
import SalesRollVersionView from './views/otb-management/inseason-roll/sales-roll-version/IndexView.vue'
import InseasonRollCompareView from './views/otb-management/inseason-roll/goal-roll/IndexView.vue'
import InseasonRollTopdownView from './views/otb-management/inseason-roll/otb-detail/IndexView.vue'
import OtbVersionManagementView from './views/otb-management/pre-season/otb-version/IndexView.vue'
import RollingWorkbenchView from './views/co-ordering/rolling-workbench/IndexView.vue'

const PlaceholderView = {
  render: () => h('div', { class: 'placeholder' }, '该页面待建设'),
}

const activeId = ref('sales-target-management')

const activeView = computed(() => {
  const views: Record<string, unknown> = {
    'sales-target-management': SalesTargetManagementView,
    'latest-otb-summary': PlaceholderView,
    'sales-roll-version': SalesRollVersionView,
    'sales-roll-compare': InseasonRollCompareView,
    'target-breakdown-version': TargetBreakdownVersionView,
    'otb-version': OtbVersionManagementView,
    'rolling-workbench': RollingWorkbenchView,
    'order-report-confirm': PlaceholderView,
    // Detail pages are currently entered via actions on list pages.
    'sales-roll-detail-topdown': InseasonRollTopdownView,
    'target-breakdown-detail': TargetBreakdownDetailTopdownView,
  }

  return views[activeId.value] ?? PlaceholderView
})
</script>

<style scoped>
.placeholder {
  padding: 40px;
  font-size: 16px;
  color: #666;
}
</style>
