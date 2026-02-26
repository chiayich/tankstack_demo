<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="sidebar-title">页面目录</div>
      <div v-for="section in nav" :key="section.id" class="nav-section">
        <div class="nav-section-title">{{ section.label }}</div>
        <button
          v-for="item in section.items"
          :key="item.id"
          type="button"
          class="nav-item"
          :class="{ active: item.id === activeId }"
          @click="handleSelect(item.id)"
        >
          {{ item.label }}
        </button>
        <div v-if="section.children" class="nav-group">
          <div v-for="child in section.children" :key="child.id" class="nav-subsection">
            <button
              v-for="sub in child.items"
              :key="sub.id"
              type="button"
              class="nav-item nav-item-sub"
              :class="{ active: sub.id === activeId }"
              @click="handleSelect(sub.id)"
            >
              {{ sub.label }}
            </button>
          </div>
        </div>
      </div>
    </aside>
    <main class="content">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ activeId: string }>()
const emit = defineEmits<{ (event: 'select', id: string): void }>()

function handleSelect(id: string) {
  emit('select', id)
}

const nav = [
  {
    id: 'sales-target',
    label: '1-销售目标管理',
    items: [{ id: 'sales-target-management', label: '1-销售目标管理' }],
  },
  {
    id: 'latest-otb-summary',
    label: '2-最新OTB汇总',
    items: [{ id: 'latest-otb-summary', label: '2-最新OTB汇总' }],
  },
  {
    id: 'version-management',
    label: '3-版本管理',
    items: [],
    children: [
      {
        id: 'version-management-group',
        label: '3-版本管理',
        items: [
          { id: 'sales-roll-version', label: '3.1-销售滚动版本' },
          { id: 'sales-roll-compare', label: '3.2-销售滚动对比' },
          { id: 'target-breakdown-version', label: '3.3-目标拆解版本' },
          { id: 'otb-version', label: '3.4-OTB版本' },
        ],
      },
    ],
  },
  {
    id: 'inseason-order',
    label: '4-季中_滚动下单',
    items: [],
    children: [
      {
        id: 'inseason-order-group',
        label: '4-季中_滚动下单',
        items: [
          { id: 'rolling-workbench', label: '4.1-滚动计算工作台' },
          { id: 'order-report-confirm', label: '4.2-下单报表确认' },
        ],
      },
    ],
  },
]
</script>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  min-height: 100vh;
  background: #f5f6fa;
}

.sidebar {
  background: #f0f2f8;
  border-right: 1px solid #c7cfe3;
  padding: 20px 16px;
}

.sidebar-title {
  font-weight: 700;
  margin-bottom: 14px;
  color: #1b1b1b;
}

.nav-section {
  margin-bottom: 18px;
}

.nav-section-title {
  background: #3f6ec6;
  color: #fff;
  font-weight: 700;
  padding: 8px 10px;
  border-radius: 4px;
  margin-bottom: 6px;
}

.nav-item {
  padding: 6px 10px;
  border-radius: 4px;
  margin-bottom: 4px;
  background: #e3e3e3;
  font-weight: 600;
  border: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.nav-item-sub {
  margin-left: 12px;
  background: #d9d9d9;
}

.nav-item.active {
  background: #cfd9f4;
  color: #1b1b1b;
}

.content {
  background: #fff;
}
</style>
