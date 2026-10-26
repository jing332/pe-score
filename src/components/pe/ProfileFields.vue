<script setup lang="ts">
import { computed } from 'vue'
import type { Gender, GradeYear, ItemResult, Profile, RawInputs } from '../../lib/pe/types'
import { formatBmi, formatNumber } from '../../lib/pe/format'
import { getGradeBand } from '../../lib/pe/standards'

const props = defineProps<{
  profile: Profile
  inputs: RawInputs
  bmiItem: ItemResult
  bmi: number | null
}>()

const emit = defineEmits<{
  'update:gender': [value: Gender]
  'update:year': [value: GradeYear]
  'update:height': [value: number | null]
  'update:weight': [value: number | null]
}>()

const heightValue = computed({
  get: () => props.inputs.heightCm,
  set: value => emit('update:height', value),
})

const weightValue = computed({
  get: () => props.inputs.weightKg,
  set: value => emit('update:weight', value),
})

const genderItems = [
  { label: '男生', value: 'male', icon: 'i-lucide-mars' },
  { label: '女生', value: 'female', icon: 'i-lucide-venus' },
]

const yearItems = [
  { label: '大一', value: 1 },
  { label: '大二', value: 2 },
  { label: '大三', value: 3 },
  { label: '大四', value: 4 },
]

const bandLabel = computed(() => getGradeBand(props.profile.year) === 'lower'
  ? '大一 · 大二标准'
  : '大三 · 大四标准')

const bmiScore = computed(() => props.bmiItem.status === 'scored' ? props.bmiItem.score : null)
const bmiColor = computed(() => {
  if (bmiScore.value === 100) return 'success'
  if (bmiScore.value === 80) return 'warning'
  if (bmiScore.value === 60) return 'error'
  return 'neutral'
})

const heightError = computed(() => {
  if (props.bmiItem.status !== 'invalid') return undefined
  return props.bmiItem.message?.includes('身高') ? props.bmiItem.message : undefined
})

const weightError = computed(() => {
  if (props.bmiItem.status !== 'invalid') return undefined
  return props.bmiItem.message?.includes('体重') ? props.bmiItem.message : undefined
})

function onGender(value: unknown) {
  if (value === 'male' || value === 'female') emit('update:gender', value)
}

function onYear(value: unknown) {
  const year = Number(value)
  if (year === 1 || year === 2 || year === 3 || year === 4) emit('update:year', year)
}
</script>

<template>
  <UCard :ui="{ body: 'p-5 sm:p-6' }">
    <template #header>
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 class="text-base font-semibold text-highlighted">
            基本信息
          </h2>
          <p class="mt-1 text-sm text-muted">
            用于确定评分表与 BMI 分档
          </p>
        </div>
        <UBadge
          :label="bandLabel"
          color="primary"
          variant="subtle"
          size="sm"
        />
      </div>
    </template>

    <div class="space-y-5">
      <URadioGroup
        :model-value="profile.gender"
        :items="genderItems"
        value-key="value"
        orientation="horizontal"
        variant="card"
        indicator="hidden"
        aria-label="性别"
        :ui="{
          fieldset: 'grid grid-cols-2 gap-2',
          legend: 'mb-2 text-xs font-semibold tracking-wide text-muted',
          item: 'flex-1 cursor-pointer items-center justify-center rounded-xl border border-default px-3 py-3 transition-colors hover:bg-elevated/50 has-data-[state=checked]:border-primary/40 has-data-[state=checked]:bg-primary/5',
          wrapper: 'items-center gap-1.5',
          label: 'text-sm font-semibold',
        }"
        @update:model-value="onGender"
      />

      <URadioGroup
        :model-value="profile.year"
        :items="yearItems"
        value-key="value"
        orientation="horizontal"
        variant="card"
        indicator="hidden"
        aria-label="年级"
        :ui="{
          fieldset: 'grid grid-cols-4 gap-1.5',
          legend: 'mb-2 text-xs font-semibold tracking-wide text-muted',
          item: 'cursor-pointer items-center justify-center rounded-lg border border-default px-1 py-2 text-center transition-colors hover:bg-elevated/50 has-data-[state=checked]:border-primary/40 has-data-[state=checked]:bg-primary/5',
          wrapper: 'items-center',
          label: 'text-sm font-medium',
        }"
        @update:model-value="onYear"
      />

      <div>
        <div class="mb-2 text-xs font-semibold tracking-wide text-muted">
          身体形态
        </div>
        <div class="grid grid-cols-2 gap-3">
          <UFormField
            label="身高"
            :error="heightError"
          >
            <div class="flex items-center gap-2">
              <UInputNumber
                v-model="heightValue"
                :min="100"
                :max="250"
                :step="0.1"
                step-snapping
                :increment="false"
                :decrement="false"
                :format-options="{ useGrouping: false, maximumFractionDigits: 1 }"
                placeholder="175"
                size="lg"
                class="min-w-0 flex-1"
                :ui="{ base: 'font-semibold' }"
              />
              <span class="shrink-0 text-sm text-muted">cm</span>
            </div>
          </UFormField>

          <UFormField
            label="体重"
            :error="weightError"
          >
            <div class="flex items-center gap-2">
              <UInputNumber
                v-model="weightValue"
                :min="20"
                :max="300"
                :step="0.1"
                step-snapping
                :increment="false"
                :decrement="false"
                :format-options="{ useGrouping: false, maximumFractionDigits: 1 }"
                placeholder="68"
                size="lg"
                class="min-w-0 flex-1"
                :ui="{ base: 'font-semibold' }"
              />
              <span class="shrink-0 text-sm text-muted">kg</span>
            </div>
          </UFormField>
        </div>

        <div class="mt-3 flex items-center justify-between gap-3 rounded-xl bg-elevated/50 px-3 py-2.5 ring ring-default">
          <div class="flex min-w-0 items-center gap-2">
            <UIcon
              name="i-lucide-scale"
              class="size-4 shrink-0 text-primary"
            />
            <span class="text-sm font-medium text-highlighted">BMI</span>
            <span
              v-if="bmi !== null"
              class="text-sm tabular-nums text-muted"
            >
              {{ formatBmi(bmi) }} · {{ bmiItem.message }}
            </span>
            <span
              v-else-if="bmiItem.status === 'invalid'"
              class="truncate text-xs text-error"
            >
              {{ bmiItem.message }}
            </span>
            <span
              v-else
              class="truncate text-xs text-muted"
            >
              填身高体重后自动计算
            </span>
          </div>
          <UBadge
            v-if="bmiScore !== null"
            :label="`${formatNumber(bmiScore, 0)} 分`"
            :color="bmiColor"
            variant="subtle"
            size="sm"
          />
          <span
            v-else
            class="text-xs text-muted"
          >—</span>
        </div>
      </div>
    </div>
  </UCard>
</template>
