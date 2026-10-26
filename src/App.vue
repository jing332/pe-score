<script setup lang="ts">
import { computed } from 'vue'
import { useHead } from '@unhead/vue'
import { useColorMode } from '@vueuse/core'
import BrandLogo from './components/pe/BrandLogo.vue'
import { SOURCE_URL } from './lib/pe/standards'

const colorMode = useColorMode()
const themeColor = computed(() => colorMode.value === 'dark' ? '#18181b' : '#ffffff')

useHead({
  htmlAttrs: {
    lang: 'zh-CN',
  },
  meta: [
    { name: 'theme-color', content: themeColor },
  ],
})

const navItems = [
  { label: '计算器', to: '/', icon: 'i-lucide-calculator' },
  { label: '评分标准', to: '/standards', icon: 'i-lucide-table-2' },
  { label: '计算说明', to: '/guide', icon: 'i-lucide-book-open' },
]
</script>

<template>
  <Suspense>
    <UApp>
      <UHeader
        title="体测计算器"
        to="/"
        :toggle="{ class: 'lg:hidden' }"
      >
        <template #left>
          <RouterLink
            to="/"
            class="focus-visible:outline-3 outline-primary/25 rounded-md p-1 -ms-1"
            aria-label="返回首页"
          >
            <BrandLogo />
          </RouterLink>
        </template>

        <UNavigationMenu
          :items="navItems"
          class="hidden lg:flex"
        />

        <template #right>
          <UColorModeButton />
        </template>

        <template #content>
          <UNavigationMenu
            :items="navItems"
            orientation="vertical"
            class="w-full"
          />
        </template>
      </UHeader>

      <UMain>
        <RouterView />
      </UMain>

      <USeparator class="print:hidden" />

      <UFooter>
        <template #left>
          <div class="flex flex-col gap-2">
            <BrandLogo />
            <p class="max-w-md text-xs leading-relaxed text-muted">
              依据《国家学生体质健康标准（2014年修订）》整理，非官方工具，结果仅供参考；最终成绩以学校认定为准。
            </p>
          </div>
        </template>

        <template #right>
          <div class="flex flex-wrap items-center gap-1">
            <UButton
              to="/standards"
              color="neutral"
              variant="ghost"
              size="sm"
              label="评分标准"
            />
            <UButton
              to="/guide"
              color="neutral"
              variant="ghost"
              size="sm"
              label="计算说明"
            />
            <UButton
              :to="SOURCE_URL"
              target="_blank"
              color="neutral"
              variant="ghost"
              size="sm"
              icon="i-lucide-external-link"
              label="数据来源"
            />
            <span class="px-2 text-xs text-muted">© {{ new Date().getFullYear() }}</span>
          </div>
        </template>
      </UFooter>
    </UApp>
  </Suspense>
</template>
