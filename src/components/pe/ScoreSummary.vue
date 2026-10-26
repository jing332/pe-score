<script setup lang="ts">
import { computed } from 'vue'
import type { PeResult } from '../../lib/pe/types'
import { GRADE_META } from '../../lib/pe/grade-meta'
import { ITEM_DEFINITIONS } from '../../lib/pe/standards'
import { formatOneDecimal, formatScore, formatTotal } from '../../lib/pe/format'
import ScoreRing from './ScoreRing.vue'
import ScoreRadar from './ScoreRadar.vue'

const props = defineProps<{
  result: PeResult
  historyCount?: number
}>()

defineEmits<{
  save: []
  copy: []
  print: []
  history: []
}>()

const missingItems = computed(() => props.result.items.filter(item => item.status !== 'scored'))
const completedPercent = computed(() => (props.result.completedCount / 7) * 100)
const nextGradeLabel = computed(() => props.result.nextGrade
  ? GRADE_META[props.result.nextGrade.grade].label
  : null)
const distanceToPerfect = computed(() => props.result.totalScore === null
  ? null
  : Math.max(0, 120 - props.result.totalScore))
const markerPosition = computed(() => {
  if (props.result.totalScore === null) return 0
  return Math.min(100, Math.max(0, (props.result.totalScore / 120) * 100))
})

const profileLabel = computed(() => {
  const years = ['大一', '大二', '大三', '大四']
  return `${props.result.profile.gender === 'male' ? '男生' : '女生'} · ${years[props.result.profile.year - 1] ?? '大一'}`
})

const printDate = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long' }).format(new Date())
</script>

<template>
  <UCard
    class="lg:sticky lg:top-24 print:static print:shadow-none"
    :ui="{ body: 'p-5 sm:p-6' }"
  >
    <template #header>
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 class="text-base font-semibold text-highlighted">
            成绩单
          </h2>
          <p class="mt-1 text-sm text-muted">
            {{ result.isComplete ? '标准分 + 附加分，实时更新' : '填写完成后自动生成' }}
          </p>
        </div>
        <UButton
          class="print:hidden"
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-lucide-history"
          label="历史"
          @click="$emit('history')"
        >
          <template #trailing>
            <UBadge
              v-if="historyCount"
              :label="String(historyCount)"
              color="neutral"
              variant="subtle"
              size="sm"
            />
          </template>
        </UButton>
      </div>
    </template>

    <div
      v-if="!result.isComplete"
      class="flex flex-col items-center"
    >
      <ScoreRing
        :total="result.totalScore"
        :grade="result.grade"
        :completed-count="result.completedCount"
        :is-complete="false"
      />

      <p class="mt-4 text-sm font-medium text-default">
        还差 {{ 7 - result.completedCount }} 项即可计算总分
      </p>
      <p class="mt-1 text-xs text-muted">
        缺项或格式不正确时不会估算总分，避免误导
      </p>

      <div class="mt-5 w-full space-y-2">
        <div
          v-for="item in missingItems"
          :key="item.key"
          class="flex items-start justify-between gap-3 rounded-lg bg-elevated/40 px-3 py-2"
        >
          <div class="flex min-w-0 items-center gap-2">
            <UIcon
              :name="item.status === 'invalid' ? 'i-lucide-circle-alert' : 'i-lucide-circle-dashed'"
              class="size-4 shrink-0"
              :class="item.status === 'invalid' ? 'text-error' : 'text-muted'"
            />
            <span class="truncate text-xs font-medium text-default">{{ item.label }}</span>
          </div>
          <span
            class="max-w-[55%] text-right text-[11px] leading-snug"
            :class="item.status === 'invalid' ? 'text-error' : 'text-muted'"
          >
            {{ item.status === 'invalid' ? item.message : '未填写' }}
          </span>
        </div>
      </div>

      <div class="mt-5 w-full">
        <div class="mb-1.5 flex items-center justify-between text-[11px] text-muted">
          <span>完成进度</span>
          <span class="tabular-nums">{{ result.completedCount }} / 7</span>
        </div>
        <div class="h-1.5 overflow-hidden rounded-full bg-elevated">
          <div
            class="h-full rounded-full bg-primary transition-[width] duration-500"
            :style="{ width: `${completedPercent}%` }"
          />
        </div>
      </div>
    </div>

    <div
      v-else
      class="space-y-6"
    >
      <div class="hidden print:block">
        <h1 class="text-xl font-bold text-highlighted">
          大学生体测成绩单
        </h1>
        <p class="mt-1 text-xs text-muted">
          {{ profileLabel }} · {{ printDate }}
        </p>
      </div>

      <div class="flex flex-col items-center">
        <ScoreRing
          :total="result.totalScore"
          :grade="result.grade"
          :completed-count="result.completedCount"
          :is-complete="true"
        />

        <div class="mt-4 grid w-full grid-cols-2 gap-2">
          <div class="rounded-xl bg-elevated/40 px-3 py-2.5">
            <p class="text-[10px] font-medium tracking-wide text-muted">
              标准分
            </p>
            <p class="mt-0.5 text-lg font-bold tabular-nums text-highlighted">
              {{ formatTotal(result.standardScore) }}
              <span class="text-[10px] font-medium text-muted">/ 100</span>
            </p>
          </div>
          <div class="rounded-xl bg-elevated/40 px-3 py-2.5">
            <p class="text-[10px] font-medium tracking-wide text-muted">
              附加分
            </p>
            <p class="mt-0.5 text-lg font-bold tabular-nums text-highlighted">
              +{{ formatOneDecimal(result.bonusScore) }}
              <span class="text-[10px] font-medium text-muted">/ 20</span>
            </p>
          </div>
        </div>

        <div
          v-if="result.nextGrade && nextGradeLabel"
          class="mt-2 flex w-full items-center gap-2 rounded-xl bg-primary/5 px-3 py-2.5 text-xs text-primary ring ring-primary/15"
        >
          <UIcon
            name="i-lucide-arrow-up-right"
            class="size-4 shrink-0"
          />
          <span>
            距<strong class="font-semibold">{{ nextGradeLabel }}</strong>还差
            <strong class="font-semibold tabular-nums">{{ formatOneDecimal(result.nextGrade.gap) }}</strong>
            分
          </span>
        </div>
        <div
          v-else
          class="mt-2 flex w-full items-center gap-2 rounded-xl bg-success/5 px-3 py-2.5 text-xs text-success ring ring-success/15"
        >
          <UIcon
            name="i-lucide-award"
            class="size-4 shrink-0"
          />
          <span v-if="distanceToPerfect === 0">
            已达满分，保持住！
          </span>
          <span v-else>
            已达优秀，距离满分还差
            <strong class="font-semibold tabular-nums">{{ formatOneDecimal(distanceToPerfect) }}</strong>
            分
          </span>
        </div>
      </div>

      <div>
        <div class="mb-2 flex items-center justify-between">
          <span class="text-[11px] font-medium text-muted">等级区间</span>
          <span class="text-[11px] tabular-nums text-muted">{{ formatTotal(result.totalScore) }} / 120</span>
        </div>
        <div class="relative">
          <div class="flex h-2 overflow-hidden rounded-full">
            <div class="w-[50%] bg-error/25" />
            <div class="w-[16.6667%] bg-warning/25" />
            <div class="w-[8.3333%] bg-info/25" />
            <div class="w-[25%] bg-success/25" />
          </div>
          <div
            class="absolute -top-1 size-4 -translate-x-1/2 rounded-full border-2 border-default bg-inverted shadow-sm transition-[left] duration-500"
            :style="{ left: `${markerPosition}%` }"
          />
        </div>
        <div class="mt-1.5 flex justify-between text-[10px] text-muted">
          <span>0</span>
          <span>60 及格</span>
          <span>80 良好</span>
          <span>90 优秀</span>
          <span>120</span>
        </div>
      </div>

      <div
        v-if="result.bonusScore > 0"
        class="flex items-start gap-2 rounded-xl bg-success/5 px-3 py-2.5 text-xs text-success ring ring-success/15"
      >
        <UIcon
          name="i-lucide-sparkles"
          class="mt-0.5 size-4 shrink-0"
        />
        <p>
          附加分 <strong class="font-semibold">+{{ formatOneDecimal(result.bonusScore) }}</strong> 已计入总分；
          附加分也能帮助等级提升，最终等级仍以学校认定为准。
        </p>
      </div>

      <div>
        <div class="mb-1 flex items-center justify-between">
          <h3 class="text-xs font-semibold tracking-wide text-highlighted">
            单项得分雷达
          </h3>
          <span class="text-[10px] text-muted">满分 100 / 项</span>
        </div>
        <ScoreRadar
          :items="result.items"
          class="mx-auto"
        />
      </div>

      <div v-if="result.suggestions.length > 0">
        <h3 class="mb-2 text-xs font-semibold tracking-wide text-highlighted">
          优先提分
        </h3>
        <div class="space-y-2">
          <div
            v-for="item in result.suggestions"
            :key="item.key"
            class="rounded-xl bg-elevated/40 px-3 py-2.5"
          >
            <div class="flex items-center gap-2">
              <UIcon
                :name="ITEM_DEFINITIONS[item.key].icon"
                class="size-4 text-primary"
              />
              <span class="text-xs font-semibold text-highlighted">{{ item.label }}</span>
              <UBadge
                :label="`${formatScore(item.score)} 分`"
                color="neutral"
                variant="subtle"
                size="sm"
              />
            </div>
            <p class="mt-1 text-[11px] leading-relaxed text-muted">
              {{ item.next?.message ?? '继续提升可提高单项得分' }}
            </p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2 print:hidden">
        <UButton
          class="col-span-2"
          color="primary"
          variant="solid"
          size="lg"
          icon="i-lucide-save"
          label="保存本次成绩"
          block
          @click="$emit('save')"
        />
        <UButton
          color="neutral"
          variant="subtle"
          icon="i-lucide-copy"
          label="复制摘要"
          @click="$emit('copy')"
        />
        <UButton
          color="neutral"
          variant="subtle"
          icon="i-lucide-printer"
          label="打印成绩单"
          @click="$emit('print')"
        />
      </div>

      <p class="text-center text-[10px] leading-relaxed text-muted">
        依据《国家学生体质健康标准（2014年修订）》计算；最终成绩与等级以学校体质测试管理部门认定为准。
      </p>
    </div>
  </UCard>
</template>
