<script setup lang="ts">
import { computed, ref } from 'vue'
import { useHead } from '@unhead/vue'
import StandardsTable from '../components/pe/StandardsTable.vue'
import {
  BMI_CATEGORIES,
  BONUS_RULES,
  ITEM_DEFINITIONS,
  ITEM_ORDER,
  SOURCE_URL,
  STANDARD_NAME,
} from '../lib/pe/standards'
import { GRADE_META, GRADE_ORDER } from '../lib/pe/grade-meta'
import { formatNumber } from '../lib/pe/format'
import type { Gender, GradeBand } from '../lib/pe/types'

useHead({
  title: '大学生体测评分标准｜国家学生体质健康标准（2014）',
  meta: [
    {
      name: 'description',
      content: '《国家学生体质健康标准（2014年修订）》大学生组完整评分表：BMI、肺活量、50米、坐位体前屈、立定跳远、引体向上/仰卧起坐、1000米/800米，以及附加分表。',
    },
  ],
})

const gender = ref<Gender>('male')
const band = ref<GradeBand>('lower')

const gradeRows = GRADE_ORDER.map(grade => GRADE_META[grade])

const bmiRows = computed(() => BMI_CATEGORIES.male.map((maleCategory) => {
  const femaleCategory = BMI_CATEGORIES.female.find(category => category.label === maleCategory.label)!
  return {
    label: maleCategory.label,
    score: maleCategory.score,
    male: formatRange(maleCategory),
    female: formatRange(femaleCategory),
  }
}))

const bonusRows = computed(() => [...BONUS_RULES.strength['male-lower']].reverse().map((maleStrength) => {
  const femaleStrength = BONUS_RULES.strength['female-lower'].find(rule => rule.bonus === maleStrength.bonus)!
  const maleEndurance = BONUS_RULES.endurance['male-lower'].find(rule => rule.bonus === maleStrength.bonus)!
  const femaleEndurance = BONUS_RULES.endurance['female-lower'].find(rule => rule.bonus === maleStrength.bonus)!

  return {
    bonus: maleStrength.bonus,
    maleStrength: maleStrength.value,
    femaleStrength: femaleStrength.value,
    maleEndurance: maleEndurance.value,
    femaleEndurance: femaleEndurance.value,
  }
}))

function formatRange(category: { min: number | null, max: number | null }): string {
  if (category.min === null && category.max !== null) return `≤ ${formatNumber(category.max, 1)}`
  if (category.max === null && category.min !== null) return `≥ ${formatNumber(category.min, 1)}`
  if (category.min !== null && category.max !== null) {
    return `${formatNumber(category.min, 1)}–${formatNumber(category.max, 1)}`
  }
  return '—'
}

function printPage() {
  window.print()
}
</script>

<template>
  <div>
    <section class="border-b border-default bg-elevated/20 print:hidden">
      <UContainer class="py-8 sm:py-10">
        <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div class="max-w-3xl">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge
                color="primary"
                variant="subtle"
                size="sm"
                icon="i-lucide-book-open-check"
              >
                2014 年修订
              </UBadge>
              <UBadge
                color="neutral"
                variant="subtle"
                size="sm"
              >
                {{ STANDARD_NAME }}
              </UBadge>
            </div>
            <h1 class="mt-4 text-3xl font-bold tracking-tight text-highlighted sm:text-4xl">
              大学生体测评分标准
            </h1>
            <p class="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              男生 / 女生、大一·大二 / 大三·大四四套标准，含附加分表。查表时按“达到哪一档取哪一档”，不做插值。
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 print:hidden">
            <UButton
              to="/"
              color="primary"
              variant="subtle"
              icon="i-lucide-calculator"
              label="去计算"
            />
            <UButton
              color="neutral"
              variant="subtle"
              icon="i-lucide-printer"
              label="打印本页"
              @click="printPage"
            />
          </div>
        </div>
      </UContainer>
    </section>

    <UContainer class="py-8 sm:py-10">
      <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] xl:gap-8">
        <div class="min-w-0 space-y-6">
          <UCard :ui="{ body: 'p-5 sm:p-6' }">
            <template #header>
              <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 class="text-base font-semibold text-highlighted">
                    单项评分表
                  </h2>
                  <p class="mt-1 text-sm text-muted">
                    选择性别与年级查看对应阈值
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2 print:hidden">
                  <div class="inline-flex rounded-lg border border-default bg-default p-0.5">
                    <UButton
                      size="xs"
                      :color="gender === 'male' ? 'primary' : 'neutral'"
                      :variant="gender === 'male' ? 'solid' : 'ghost'"
                      label="男生"
                      :aria-pressed="gender === 'male'"
                      @click="gender = 'male'"
                    />
                    <UButton
                      size="xs"
                      :color="gender === 'female' ? 'primary' : 'neutral'"
                      :variant="gender === 'female' ? 'solid' : 'ghost'"
                      label="女生"
                      :aria-pressed="gender === 'female'"
                      @click="gender = 'female'"
                    />
                  </div>

                  <div class="inline-flex rounded-lg border border-default bg-default p-0.5">
                    <UButton
                      size="xs"
                      :color="band === 'lower' ? 'primary' : 'neutral'"
                      :variant="band === 'lower' ? 'solid' : 'ghost'"
                      label="大一 · 大二"
                      :aria-pressed="band === 'lower'"
                      @click="band = 'lower'"
                    />
                    <UButton
                      size="xs"
                      :color="band === 'upper' ? 'primary' : 'neutral'"
                      :variant="band === 'upper' ? 'solid' : 'ghost'"
                      label="大三 · 大四"
                      :aria-pressed="band === 'upper'"
                      @click="band = 'upper'"
                    />
                  </div>
                </div>
              </div>
            </template>

            <StandardsTable
              :gender="gender"
              :band="band"
            />
          </UCard>

          <UCard :ui="{ body: 'p-5 sm:p-6' }">
            <template #header>
              <div>
                <h2 class="text-base font-semibold text-highlighted">
                  附加分评分表
                </h2>
                <p class="mt-1 text-sm text-muted">
                  单项达到 100 分后，按超过的次数或减少的秒数加分，每项最多 +10 分
                </p>
              </div>
            </template>

            <div class="overflow-x-auto rounded-xl border border-default">
              <table class="w-full min-w-[560px] border-collapse text-sm">
                <thead>
                  <tr class="bg-elevated/60 text-xs text-muted">
                    <th class="border-b border-default px-3 py-2.5 text-left font-semibold">
                      加分
                    </th>
                    <th class="border-b border-default px-3 py-2.5 text-center font-semibold">
                      男生引体向上<br><span class="font-normal text-dimmed">超过次数</span>
                    </th>
                    <th class="border-b border-default px-3 py-2.5 text-center font-semibold">
                      男生 1000 米<br><span class="font-normal text-dimmed">减少秒数</span>
                    </th>
                    <th class="border-b border-default px-3 py-2.5 text-center font-semibold">
                      女生仰卧起坐<br><span class="font-normal text-dimmed">超过次数</span>
                    </th>
                    <th class="border-b border-default px-3 py-2.5 text-center font-semibold">
                      女生 800 米<br><span class="font-normal text-dimmed">减少秒数</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in bonusRows"
                    :key="row.bonus"
                    class="border-b border-default/60 last:border-b-0"
                  >
                    <td class="px-3 py-2 font-semibold tabular-nums text-primary">
                      +{{ row.bonus }}
                    </td>
                    <td class="px-3 py-2 text-center tabular-nums text-default">
                      +{{ row.maleStrength }} 次
                    </td>
                    <td class="px-3 py-2 text-center tabular-nums text-default">
                      -{{ row.maleEndurance }} 秒
                    </td>
                    <td class="px-3 py-2 text-center tabular-nums text-default">
                      +{{ row.femaleStrength }} 次
                    </td>
                    <td class="px-3 py-2 text-center tabular-nums text-default">
                      -{{ row.femaleEndurance }} 秒
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p class="mt-3 text-[11px] leading-relaxed text-muted">
              注：附加分只对上述四项指标生效；单项未达到 100 分时不计算附加分。两项附加分合计上限为 20 分，总分上限 120 分。
            </p>
          </UCard>

          <UCard :ui="{ body: 'p-5 sm:p-6' }">
            <template #header>
              <div>
                <h2 class="text-base font-semibold text-highlighted">
                  体重指数（BMI）分档
                </h2>
                <p class="mt-1 text-sm text-muted">
                  BMI = 体重（千克）÷ 身高²（米²），保留 1 位小数后分档
                </p>
              </div>
            </template>

            <div class="overflow-x-auto rounded-xl border border-default">
              <table class="w-full min-w-[420px] border-collapse text-sm">
                <thead>
                  <tr class="bg-elevated/60 text-xs text-muted">
                    <th class="border-b border-default px-3 py-2.5 text-left font-semibold">
                      等级
                    </th>
                    <th class="border-b border-default px-3 py-2.5 text-center font-semibold">
                      单项得分
                    </th>
                    <th
                      class="border-b border-default px-3 py-2.5 text-center font-semibold"
                      :class="gender === 'male' ? 'bg-primary/5 text-primary' : ''"
                    >
                      男生
                    </th>
                    <th
                      class="border-b border-default px-3 py-2.5 text-center font-semibold"
                      :class="gender === 'female' ? 'bg-primary/5 text-primary' : ''"
                    >
                      女生
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in bmiRows"
                    :key="row.label"
                    class="border-b border-default/60 last:border-b-0"
                  >
                    <td class="px-3 py-2 font-medium text-default">
                      {{ row.label }}
                    </td>
                    <td class="px-3 py-2 text-center font-semibold tabular-nums text-highlighted">
                      {{ row.score }}
                    </td>
                    <td
                      class="px-3 py-2 text-center tabular-nums text-default"
                      :class="gender === 'male' ? 'bg-primary/5 font-medium text-primary' : ''"
                    >
                      {{ row.male }}
                    </td>
                    <td
                      class="px-3 py-2 text-center tabular-nums text-default"
                      :class="gender === 'female' ? 'bg-primary/5 font-medium text-primary' : ''"
                    >
                      {{ row.female }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </UCard>
        </div>

        <aside class="space-y-4 print:hidden lg:sticky lg:top-24 lg:self-start">
          <UCard :ui="{ body: 'p-5' }">
            <h2 class="text-sm font-semibold text-highlighted">
              评分规则速览
            </h2>
            <div class="mt-3 space-y-2.5">
              <div
                v-for="grade in gradeRows"
                :key="grade.label"
                class="flex items-center justify-between gap-2"
              >
                <UBadge
                  :label="grade.label"
                  :color="grade.color"
                  variant="subtle"
                  size="sm"
                />
                <span class="text-[11px] tabular-nums text-muted">{{ grade.description }}</span>
              </div>
            </div>

            <USeparator class="my-4" />

            <h3 class="text-xs font-semibold text-highlighted">
              单项权重
            </h3>
            <div class="mt-2 space-y-1.5">
              <div
                v-for="key in ITEM_ORDER"
                :key="key"
                class="flex items-center justify-between text-xs"
              >
                <span class="text-default">{{ ITEM_DEFINITIONS[key].shortLabel }}</span>
                <span class="tabular-nums text-muted">{{ ITEM_DEFINITIONS[key].weight }}%</span>
              </div>
            </div>

            <USeparator class="my-4" />

            <p class="text-[11px] leading-relaxed text-muted">
              标准分 = Σ（单项得分 × 权重），满分 100；附加分满分 20；总分满分 120。等级按总分评定。
            </p>
          </UCard>

          <UCard
            :ui="{ body: 'p-5' }"
            variant="subtle"
          >
            <h2 class="text-sm font-semibold text-highlighted">
              数据来源
            </h2>
            <p class="mt-2 text-[11px] leading-relaxed text-muted">
              教育部《国家学生体质健康标准（2014年修订）》（教体艺〔2014〕5号）。
            </p>
            <UButton
              :to="SOURCE_URL"
              target="_blank"
              color="neutral"
              variant="link"
              size="sm"
              trailing-icon="i-lucide-external-link"
              label="查看教育部原文"
              class="mt-2 px-0"
            />
            <p class="mt-3 border-t border-default pt-3 text-[10px] leading-relaxed text-dimmed">
              本工具非官方产品，评分表仅供核对参考；各校可能有补测、免测、评优等补充规定，请以学校通知为准。
            </p>
          </UCard>
        </aside>
      </div>
    </UContainer>
  </div>
</template>
