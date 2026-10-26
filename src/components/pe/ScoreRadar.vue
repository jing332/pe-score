<script setup lang="ts">
import { computed } from 'vue'
import type { ItemResult } from '../../lib/pe/types'
import { ITEM_DEFINITIONS } from '../../lib/pe/standards'

const props = defineProps<{
  items: ItemResult[]
}>()

const CENTER_X = 140
const CENTER_Y = 125
const RADIUS = 78
const LABEL_RADIUS = RADIUS + 19
const RING_STEPS = [20, 40, 60, 80, 100]

interface Axis {
  x: number
  y: number
  labelX: number
  labelY: number
  anchor: 'start' | 'middle' | 'end'
  label: string
  score: number
}

const axes = computed<Axis[]>(() => props.items.map((item, index) => {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / props.items.length
  const score = item.score ?? 0
  const pointRadius = RADIUS * (score / 100)
  const labelX = CENTER_X + Math.cos(angle) * LABEL_RADIUS
  const labelY = CENTER_Y + Math.sin(angle) * LABEL_RADIUS
  const anchor = labelX < CENTER_X - 12 ? 'end' : labelX > CENTER_X + 12 ? 'start' : 'middle'

  return {
    x: CENTER_X + Math.cos(angle) * pointRadius,
    y: CENTER_Y + Math.sin(angle) * pointRadius,
    labelX,
    labelY,
    anchor,
    label: ITEM_DEFINITIONS[item.key].shortLabel,
    score,
  }
}))

const polygonPoints = computed(() => axes.value.map(axis => `${axis.x},${axis.y}`).join(' '))

const gridPolygons = computed(() => RING_STEPS.map((step) => {
  const points = axes.value.map((_, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / axes.value.length
    const radius = RADIUS * (step / 100)
    return `${CENTER_X + Math.cos(angle) * radius},${CENTER_Y + Math.sin(angle) * radius}`
  })
  return points.join(' ')
}))

const labelSummary = computed(() => axes.value
  .map(axis => `${axis.label} ${axis.score} 分`)
  .join('，'))
</script>

<template>
  <svg
    viewBox="0 0 280 250"
    class="h-auto w-full max-w-[300px] overflow-visible"
    role="img"
    :aria-label="`单项得分雷达图：${labelSummary}`"
  >
    <title>单项得分雷达图</title>
    <desc>{{ labelSummary }}</desc>

    <g>
      <polygon
        v-for="points in gridPolygons"
        :key="points"
        :points="points"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
        class="text-neutral-200 dark:text-neutral-700"
      />
      <line
        v-for="axis in axes"
        :key="`line-${axis.label}`"
        :x1="CENTER_X"
        :y1="CENTER_Y"
        :x2="CENTER_X + (axis.labelX - CENTER_X) * (RADIUS / (RADIUS + 19))"
        :y2="CENTER_Y + (axis.labelY - CENTER_Y) * (RADIUS / (RADIUS + 19))"
        stroke="currentColor"
        stroke-width="0.8"
        stroke-dasharray="2 3"
        class="text-neutral-200 dark:text-neutral-700"
      />
    </g>

    <polygon
      :points="polygonPoints"
      fill="currentColor"
      class="text-primary/15"
    />
    <polygon
      :points="polygonPoints"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linejoin="round"
      class="text-primary"
    />

    <g
      v-for="axis in axes"
      :key="axis.label"
    >
      <circle
        :cx="axis.x"
        :cy="axis.y"
        r="2.8"
        fill="currentColor"
        class="text-primary"
      />
      <text
        :x="axis.labelX"
        :y="axis.labelY"
        :text-anchor="axis.anchor"
        dominant-baseline="middle"
        fill="currentColor"
        font-size="10"
        font-weight="500"
        class="text-muted"
      >
        {{ axis.label }}
      </text>
    </g>
  </svg>
</template>
