<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { HistoryRecord } from '../../lib/pe/types'
import { GRADE_META } from '../../lib/pe/grade-meta'
import { formatDate, formatOneDecimal, formatTotal } from '../../lib/pe/format'

const props = defineProps<{
  records: HistoryRecord[]
}>()

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<{
  load: [record: HistoryRecord]
  remove: [id: string]
  clear: []
}>()

const confirmClear = ref(false)

watch(open, (value) => {
  if (!value) confirmClear.value = false
})

const hasRecords = computed(() => props.records.length > 0)

function yearLabel(year: number): string {
  return ['大一', '大二', '大三', '大四'][year - 1] ?? '大一'
}

function profileLabel(record: HistoryRecord): string {
  return `${record.profile.gender === 'male' ? '男生' : '女生'} · ${yearLabel(record.profile.year)}`
}

function onLoad(record: HistoryRecord) {
  emit('load', record)
  open.value = false
}

function onClear() {
  if (!confirmClear.value) {
    confirmClear.value = true
    return
  }
  emit('clear')
  confirmClear.value = false
}
</script>

<template>
  <UDrawer
    v-model:open="open"
    title="历史成绩"
    description="成绩只保存在本机浏览器，最多保留 30 条。"
    direction="right"
    :ui="{ content: 'max-w-md' }"
  >
    <template #body>
      <div
        v-if="!hasRecords"
        class="flex flex-col items-center justify-center py-16 text-center"
      >
        <span class="grid size-14 place-items-center rounded-2xl bg-elevated/60 text-muted ring ring-default">
          <UIcon
            name="i-lucide-history"
            class="size-6"
          />
        </span>
        <p class="mt-4 text-sm font-semibold text-highlighted">
          还没有保存过成绩
        </p>
        <p class="mt-1 max-w-xs text-xs leading-relaxed text-muted">
          填写完 7 项后，点击成绩单里的「保存本次成绩」即可在这里回看。
        </p>
      </div>

      <div
        v-else
        class="space-y-3"
      >
        <div
          v-for="record in records"
          :key="record.id"
          class="rounded-xl border border-default bg-elevated/30 p-3"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-medium text-muted">{{ profileLabel(record) }}</span>
                <UBadge
                  :label="GRADE_META[record.grade].label"
                  :color="GRADE_META[record.grade].color"
                  variant="subtle"
                  size="sm"
                />
                <span
                  v-if="record.bonusScore > 0"
                  class="text-[10px] text-success"
                >
                  含附加 +{{ formatOneDecimal(record.bonusScore) }}
                </span>
              </div>
              <p class="mt-1 text-[11px] text-muted">
                {{ formatDate(record.createdAt) }}
              </p>
            </div>
            <div class="text-right">
              <p class="text-xl font-bold tabular-nums text-highlighted">
                {{ formatTotal(record.totalScore) }}
              </p>
              <p class="text-[10px] text-muted">
                标准分 {{ formatTotal(record.standardScore) }}
              </p>
            </div>
          </div>

          <div class="mt-3 flex items-center gap-2">
            <UButton
              color="primary"
              variant="subtle"
              size="xs"
              icon="i-lucide-rotate-ccw"
              label="载入"
              @click="onLoad(record)"
            />
            <UButton
              color="neutral"
              variant="ghost"
              size="xs"
              icon="i-lucide-trash-2"
              label="删除"
              @click="emit('remove', record.id)"
            />
          </div>
        </div>
      </div>
    </template>

    <template
      v-if="hasRecords"
      #footer
    >
      <div class="flex items-center justify-between gap-3">
        <p class="text-[11px] text-muted">
          共 {{ records.length }} 条记录
        </p>
        <UButton
          :color="confirmClear ? 'error' : 'neutral'"
          :variant="confirmClear ? 'subtle' : 'ghost'"
          size="sm"
          icon="i-lucide-trash-2"
          :label="confirmClear ? '确认清空全部？' : '清空全部'"
          @click="onClear"
        />
      </div>
    </template>
  </UDrawer>
</template>
