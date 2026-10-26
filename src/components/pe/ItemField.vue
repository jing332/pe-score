<script setup lang="ts">
import { computed } from 'vue'
import type { Gender, ItemResult } from '../../lib/pe/types'
import type { ScoredItemKey } from '../../lib/pe/standards'
import { getItemDescription, getItemLabel, getItemUnit, getScoreBand, ITEM_DEFINITIONS } from '../../lib/pe/standards'
import { formatNumber, formatOneDecimal } from '../../lib/pe/format'
import DurationField from './DurationField.vue'

const props = defineProps<{
  itemKey: ScoredItemKey
  item: ItemResult
  modelValue: number | null
  gender: Gender
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
}>()

const definition = computed(() => ITEM_DEFINITIONS[props.itemKey])
const label = computed(() => getItemLabel(props.itemKey, props.gender))
const unit = computed(() => getItemUnit(props.itemKey))
const description = computed(() => getItemDescription(props.itemKey, props.gender))
const inputId = computed(() => `pe-item-${props.itemKey}`)

const inputValue = computed<number | null>({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

const scoreBand = computed(() => props.item.score === null ? null : getScoreBand(props.item.score))
const color = computed(() => scoreBand.value?.color ?? 'neutral')
const scoreText = computed(() => props.item.score === null ? '—' : `${props.item.score}`)
const scoreSuffix = computed(() => props.item.score === null ? '待填写' : '分')
const scoreClass = computed(() => {
  if (props.item.score === null) return 'text-muted'
  if (props.item.score >= 90) return 'text-success'
  if (props.item.score >= 80) return 'text-info'
  if (props.item.score >= 60) return 'text-warning'
  return 'text-error'
})
const barClass = computed(() => {
  if (props.item.score === null) return 'bg-transparent'
  if (props.item.score >= 90) return 'bg-success'
  if (props.item.score >= 80) return 'bg-info'
  if (props.item.score >= 60) return 'bg-warning'
  return 'bg-error'
})
const error = computed(() => props.item.status === 'invalid' ? props.item.message : null)
const hint = computed(() => props.item.status === 'scored' && props.item.belowMinimum ? props.item.message : null)
const weightedText = computed(() => props.item.weighted === null ? null : formatOneDecimal(props.item.weighted))

const formatOptions = computed(() => ({
  useGrouping: false,
  maximumFractionDigits: definition.value.decimals,
}))
</script>

<template>
  <div class="py-4 first:pt-0 last:pb-0">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div class="flex min-w-0 flex-1 items-start gap-3">
        <span class="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-elevated/70 text-primary ring ring-default">
          <UIcon
            :name="definition.icon"
            class="size-4"
          />
        </span>

        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
            <label
              :for="inputId"
              class="text-sm font-semibold text-highlighted"
            >
              {{ label }}
            </label>
            <UBadge
              :label="`权重 ${formatNumber(definition.weight, 0)}%`"
              color="neutral"
              variant="subtle"
              size="sm"
            />
            <UBadge
              v-if="item.bonus > 0"
              :label="`附加 +${item.bonus}`"
              color="success"
              variant="subtle"
              size="sm"
            />
          </div>
          <p class="mt-0.5 text-xs leading-relaxed text-muted">
            {{ description }}
          </p>
        </div>
      </div>

      <div class="w-full shrink-0 sm:w-56 lg:w-64">
        <DurationField
          v-if="itemKey === 'endurance'"
          v-model="inputValue"
          :error="error ?? undefined"
        />
        <div
          v-else
          class="flex items-center gap-2"
        >
          <UInputNumber
            :id="inputId"
            v-model="inputValue"
            :min="definition.min"
            :max="definition.max"
            :step="definition.step"
            :step-snapping="definition.decimals > 0"
            :increment="false"
            :decrement="false"
            :format-options="formatOptions"
            :placeholder="definition.placeholder"
            :aria-invalid="item.status === 'invalid'"
            size="lg"
            class="min-w-0 flex-1"
            :ui="{ base: 'font-semibold tabular-nums' }"
          />
          <span class="w-12 shrink-0 text-xs text-muted">{{ unit }}</span>
        </div>
        <p
          v-if="error"
          class="mt-1.5 text-xs text-error"
        >
          {{ error }}
        </p>
        <p
          v-else-if="hint"
          class="mt-1.5 text-xs text-warning"
        >
          {{ hint }}
        </p>
      </div>

      <div class="flex shrink-0 items-center justify-between gap-3 sm:w-24 sm:flex-col sm:items-end sm:gap-0.5">
        <div class="flex items-baseline gap-1">
          <span
            class="text-xl font-bold tabular-nums"
            :class="scoreClass"
          >{{ scoreText }}</span>
          <span class="text-[10px] text-muted">{{ scoreSuffix }}</span>
        </div>
        <div class="text-right">
          <UBadge
            v-if="scoreBand"
            :label="scoreBand.label"
            :color="color"
            variant="subtle"
            size="sm"
          />
          <span
            v-if="weightedText"
            class="ml-1 text-[10px] tabular-nums text-muted"
          >
            加权 {{ weightedText }}
          </span>
        </div>
      </div>
    </div>

    <div class="mt-3 h-1 overflow-hidden rounded-full bg-elevated">
      <div
        class="h-full rounded-full transition-[width] duration-500"
        :class="barClass"
        :style="{ width: `${item.score ?? 0}%` }"
      />
    </div>
  </div>
</template>
