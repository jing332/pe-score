<script setup lang="ts">
import { computed } from 'vue'
import type { Grade } from '../../lib/pe/types'
import { GRADE_META } from '../../lib/pe/grade-meta'
import { formatTotal } from '../../lib/pe/format'

const props = defineProps<{
  total: number | null
  grade: Grade | null
  completedCount: number
  isComplete: boolean
}>()

const MAX_TOTAL = 120
const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const percent = computed(() => {
  if (props.total === null) return 0
  return Math.min(100, Math.max(0, (props.total / MAX_TOTAL) * 100))
})

const dashOffset = computed(() => CIRCUMFERENCE * (1 - percent.value / 100))
const ringColorClass = computed(() => props.grade
  ? GRADE_META[props.grade].textClass
  : 'text-neutral-300 dark:text-neutral-700')
const gradeLabel = computed(() => props.grade ? GRADE_META[props.grade].label : '待完成')
const ariaLabel = computed(() => {
  if (!props.isComplete || props.total === null) {
    return `体测成绩尚未完成，已完成 ${props.completedCount} 项，共 7 项`
  }
  return `体测总分 ${formatTotal(props.total)} 分，满分 120 分，等级${gradeLabel.value}`
})
</script>

<template>
  <div
    class="relative grid size-48 shrink-0 place-items-center"
    role="img"
    :aria-label="ariaLabel"
  >
    <svg
      viewBox="0 0 120 120"
      class="absolute inset-0 size-full -rotate-90"
    >
      <circle
        cx="60"
        cy="60"
        :r="RADIUS"
        fill="none"
        stroke="currentColor"
        stroke-width="7"
        class="text-neutral-200 dark:text-neutral-800"
      />
      <circle
        cx="60"
        cy="60"
        :r="RADIUS"
        fill="none"
        stroke="currentColor"
        stroke-width="7"
        stroke-linecap="round"
        :stroke-dasharray="CIRCUMFERENCE"
        :stroke-dashoffset="dashOffset"
        class="transition-[stroke-dashoffset] duration-700 ease-out"
        :class="ringColorClass"
      />
    </svg>

    <div class="relative flex flex-col items-center text-center">
      <span class="text-[11px] font-medium tracking-wide text-muted">
        {{ isComplete ? '总分' : '体测总分' }}
      </span>
      <div class="mt-0.5 flex items-baseline gap-1">
        <span class="text-4xl font-bold tabular-nums tracking-tight text-highlighted">
          {{ formatTotal(total) }}
        </span>
        <span class="text-xs font-medium text-muted">/ 120</span>
      </div>
      <UBadge
        class="mt-2"
        :label="gradeLabel"
        :color="grade ? GRADE_META[grade].color : 'neutral'"
        :variant="grade ? 'subtle' : 'outline'"
        size="sm"
      />
      <span
        v-if="!isComplete"
        class="mt-1 text-[10px] text-muted"
      >
        已完成 {{ completedCount }} / 7
      </span>
    </div>
  </div>
</template>
