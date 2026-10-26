<script setup lang="ts">
import { ref, watch } from 'vue'
import { splitDuration } from '../../lib/pe/format'

const props = defineProps<{
  modelValue: number | null
  error?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
}>()

const minutes = ref<number | null>(null)
const seconds = ref<number | null>(null)
const syncing = ref(false)

watch(() => props.modelValue, (value) => {
  if (syncing.value) {
    syncing.value = false
    return
  }

  if (value === null) {
    minutes.value = null
    seconds.value = null
    return
  }

  const parts = splitDuration(value)
  minutes.value = parts.minutes
  seconds.value = parts.seconds
}, { immediate: true })

watch([minutes, seconds], ([minuteValue, secondValue]) => {
  if (syncing.value) return

  if (minuteValue === null && secondValue === null) {
    if (props.modelValue !== null) {
      syncing.value = true
      emit('update:modelValue', null)
    }
    return
  }

  const total = (minuteValue ?? 0) * 60 + (secondValue ?? 0)
  if (total !== props.modelValue) {
    syncing.value = true
    emit('update:modelValue', total)
  }
})
</script>

<template>
  <div>
    <div class="flex items-center gap-2">
      <div class="flex min-w-0 flex-1 items-center gap-1.5">
        <UInputNumber
          v-model="minutes"
          :min="0"
          :max="15"
          :step="1"
          :increment="false"
          :decrement="false"
          :format-options="{ useGrouping: false, maximumFractionDigits: 0 }"
          placeholder="3"
          size="lg"
          class="min-w-0 flex-1"
          :ui="{ base: 'text-center font-semibold' }"
          aria-label="分钟"
        />
        <span class="shrink-0 text-xs text-muted">分</span>
      </div>

      <span class="-mt-0.5 text-lg font-semibold text-muted">:</span>

      <div class="flex min-w-0 flex-1 items-center gap-1.5">
        <UInputNumber
          v-model="seconds"
          :min="0"
          :max="59"
          :step="1"
          :increment="false"
          :decrement="false"
          :format-options="{ useGrouping: false, minimumIntegerDigits: 2, maximumFractionDigits: 0 }"
          placeholder="05"
          size="lg"
          class="min-w-0 flex-1"
          :ui="{ base: 'text-center font-semibold' }"
          aria-label="秒"
        />
        <span class="shrink-0 text-xs text-muted">秒</span>
      </div>
    </div>
    <p
      v-if="error"
      class="mt-1.5 text-xs text-error"
    >
      {{ error }}
    </p>
  </div>
</template>
