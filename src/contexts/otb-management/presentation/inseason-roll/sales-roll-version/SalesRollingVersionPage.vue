<template>
  <SalesTargetManagementPage
    :page-code="PAGE_CODE_SALES_ROLLING_VERSION"
    :enable-sales-rolling-version-create-dialog="true"
  />
</template>

<script setup lang="ts">
import SalesTargetManagementPage from '../../../../goal-management/presentation/sales-target-management/SalesTargetManagementPage.vue'
import { PAGE_CODE_SALES_ROLLING_VERSION } from '../../../../../shared/infrastructure/page-schema/layout-gateway'
</script>
