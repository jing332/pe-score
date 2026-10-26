<script setup lang="ts">
import { computed } from 'vue'
import type { Gender, GradeBand } from '../../lib/pe/types'
import { getItemLabel, getScoreBand, getStandardMatrix, SCORED_ITEM_KEYS, WEIGHTS } from '../../lib/pe/standards'
import { formatNumber, formatTimeMark } from '../../lib/pe/format'

type ScoredKey = typeof SCORED_ITEM_KEYS[number]

const props = defineProps<{
  gender: Gender
  band: GradeBand
}>()

const rows = computed(() => getStandardMatrix(props.gender, props.band))

const bandLabel = computed(() => props.band === 'lower' ? '大一 · 大二' : '大三 · 大四')

function columnLabel(key: ScoredKey): string {
  if (key === 'strength') return props.gender === 'male' ? '引体向上' : '仰卧起坐'
  if (key === 'endurance') return props.gender === 'male' ? '1000 米' : '800 米'
  return getItemLabel(key, props.gender)
}

function columnUnit(key: ScoredKey): string {
  if (key === 'vitalCapacity') return 'mL'
  if (key === 'sprint50') return '秒'
  if (key === 'sitAndReach' || key === 'standingLongJump') return '厘米'
  if (key === 'strength') return '次'
  return '分′秒″'
}

function formatValue(key: ScoredKey, value: number | undefined): string {
  if (value === undefined) return '—'
  if (key === 'endurance') return formatTimeMark(value)
  if (key === 'sprint50' || key === 'sitAndReach') return formatNumber(value, 1)
  return formatNumber(value, 0)
}

function levelClass(score: number): string {
  if (score >= 90) return 'text-success'
  if (score >= 80) return 'text-info'
  if (score >= 60) return 'text-warning'
  return 'text-error'
}
</script>

<template>
  <div>
    <div class="mb-2 flex items-center justify-between gap-3">
      <p class="text-xs font-medium text-muted">
        {{ gender === 'male' ? '男生' : '女生' }} · {{ bandLabel }}
      </p>
      <p class="text-[10px] text-muted">
        成绩达到阈值即得该档分
      </p>
    </div>

    <div class="overflow-x-auto rounded-xl border border-default">
      <table class="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr class="bg-elevated/60 text-left">
            <th class="sticky left-0 z-20 w-16 border-b border-default bg-elevated px-3 py-2.5 text-xs font-semibold text-muted">
              等级
            </th>
            <th class="w-14 border-b border-default px-2 py-2.5 text-center text-xs font-semibold text-muted">
              得分
            </th>
            <th
              v-for="key in SCORED_ITEM_KEYS"
              :key="key"
              class="border-b border-default px-2 py-2.5 text-center text-xs font-semibold text-muted"
            >
              <div>{{ columnLabel(key) }}</div>
              <div class="mt-0.5 text-[10px] font-normal text-dimmed">
                {{ columnUnit(key) }} · {{ WEIGHTS[key] }}%
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in rows"
            :key="row.score"
            class="border-b border-default/60 transition-colors last:border-b-0 hover:bg-elevated/30"
          >
            <td
              class="sticky left-0 z-10 bg-default px-3 py-2 text-xs font-medium"
              :class="levelClass(row.score)"
            >
              {{ getScoreBand(row.score).label }}
            </td>
            <td class="bg-default px-2 py-2 text-center text-xs font-semibold tabular-nums text-highlighted">
              {{ row.score }}
            </td>
            <td
              v-for="key in SCORED_ITEM_KEYS"
              :key="key"
              class="px-2 py-2 text-center tabular-nums text-default"
              :class="row.values[key] === undefined ? 'text-dimmed' : ''"
            >
              {{ formatValue(key, row.values[key]) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="mt-2 text-[11px] leading-relaxed text-muted">
      注：表格按官方评分表整理，成绩介于两档之间时按较低档计分；低于最低档按 0 分计。
    </p>
  </div>
</template>
