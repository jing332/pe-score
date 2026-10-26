<script setup lang="ts">
defineProps<{
  compact?: boolean
}>()
</script>

<template>
  <span class="inline-flex items-center gap-2.5">
    <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-white shadow-sm shadow-primary/25">
      <UIcon
        name="i-lucide-activity"
        class="size-5"
      />
    </span>
    <span
      v-if="!compact"
      class="flex flex-col leading-none"
    >
      <span class="text-base font-bold tracking-tight text-highlighted">体测计算器</span>
      <span class="mt-0.5 text-[10px] font-medium tracking-[0.18em] text-muted">PE SCORE</span>
    </span>
  </span>
</template>
