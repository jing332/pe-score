<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useHead } from '@unhead/vue'
import ProfileFields from '../components/pe/ProfileFields.vue'
import ItemField from '../components/pe/ItemField.vue'
import ScoreSummary from '../components/pe/ScoreSummary.vue'
import HistoryDrawer from '../components/pe/HistoryDrawer.vue'
import { usePeCalculator } from '../composables/usePeCalculator'
import { usePeHistory } from '../composables/usePeHistory'
import { ITEM_DEFINITIONS, ITEM_ORDER, SCORED_ITEM_KEYS } from '../lib/pe/standards'
import type { ScoredItemKey } from '../lib/pe/standards'
import { GRADE_META, GRADE_ORDER } from '../lib/pe/grade-meta'
import {
  formatBmi,
  formatDate,
  formatDuration,
  formatNumber,
  formatOneDecimal,
  formatScore,
  formatTimeMark,
  formatTotal,
} from '../lib/pe/format'
import type { HistoryRecord } from '../lib/pe/types'

useHead({
  title: '大学生体测成绩计算器｜国家学生体质健康标准（2014）',
  meta: [
    {
      name: 'description',
      content: '输入身高体重、肺活量、50米、坐位体前屈、立定跳远、引体向上或仰卧起坐、1000米或800米，实时计算单项得分、标准分、附加分、总分和等级。',
    },
  ],
})

const toast = useToast()
const {
  draft,
  result,
  reset: resetDraft,
  fillExample,
  load: loadDraft,
} = usePeCalculator()
const {
  records,
  save,
  remove,
  clear: clearHistory,
} = usePeHistory()

const historyOpen = ref(false)
const historyCount = computed(() => records.value.length)

const bmiItem = computed(() => result.value.items.find(item => item.key === 'bmi')!)
const metricItems = computed(() => SCORED_ITEM_KEYS.map(key => ({
  key,
  item: result.value.items.find(item => item.key === key)!,
})))

const weightRows = computed(() => ITEM_ORDER.map(key => ({
  key,
  label: ITEM_DEFINITIONS[key].shortLabel,
  weight: ITEM_DEFINITIONS[key].weight,
})))

const hasAnyData = computed(() => Object.values(draft.value.inputs).some(value => value !== null))
const gradeRows = GRADE_ORDER.map(grade => GRADE_META[grade])

function getItemInput(key: ScoredItemKey): number | null {
  if (key === 'endurance') return draft.value.inputs.enduranceSeconds
  return draft.value.inputs[key]
}

function setItemInput(key: ScoredItemKey, value: number | null) {
  if (key === 'endurance') {
    draft.value.inputs.enduranceSeconds = value
  } else {
    draft.value.inputs[key] = value
  }
}

function scrollToCalculator() {
  document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function scrollToSummary() {
  await nextTick()
  document.getElementById('score-summary')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function onReset() {
  if (hasAnyData.value && !window.confirm('确定清空当前填写的成绩吗？')) return
  resetDraft()
  toast.add({
    title: '已清空',
    description: '可以重新填写一组新的成绩。',
    color: 'neutral',
    icon: 'i-lucide-eraser',
  })
}

async function onFillExample() {
  if (hasAnyData.value && !window.confirm('填入示例会覆盖当前内容，继续吗？')) return
  fillExample()
  await scrollToSummary()
  toast.add({
    title: '已填入示例',
    description: '男 / 大二，175cm、68kg，完整 7 项示例数据。',
    color: 'primary',
    icon: 'i-lucide-sparkles',
  })
}

function onSave() {
  const record = save(result.value, draft.value.inputs)
  if (!record) return

  toast.add({
    title: '成绩已保存',
    description: '可在「历史」中回看这组成绩。',
    color: 'success',
    icon: 'i-lucide-check',
  })
}

function onLoadRecord(record: HistoryRecord) {
  loadDraft({ profile: record.profile, inputs: record.inputs })
  historyOpen.value = false
  void scrollToSummary()
  toast.add({
    title: '已载入历史成绩',
    description: `${record.profile.gender === 'male' ? '男生' : '女生'} · ${formatDate(record.createdAt)}`,
    color: 'primary',
    icon: 'i-lucide-rotate-ccw',
  })
}

function onRemoveRecord(id: string) {
  remove(id)
  toast.add({
    title: '记录已删除',
    color: 'neutral',
    icon: 'i-lucide-trash-2',
  })
}

function onClearHistory() {
  clearHistory()
  toast.add({
    title: '历史已清空',
    color: 'neutral',
    icon: 'i-lucide-trash-2',
  })
}

function buildSummary(): string {
  const current = result.value
  if (!current.isComplete || current.totalScore === null || !current.grade) return ''

  const lines: string[] = [
    '大学生体测成绩单',
    `${current.profile.gender === 'male' ? '男生' : '女生'} · ${['大一', '大二', '大三', '大四'][current.profile.year - 1] ?? '大一'}`,
    `日期：${new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long' }).format(new Date())}`,
    '',
  ]

  for (const item of current.items) {
    if (item.status !== 'scored' || item.score === null) continue
    let rawText = ''
    if (item.key === 'bmi') rawText = `BMI ${formatBmi(item.raw)}`
    else if (item.key === 'endurance' && item.raw !== null) rawText = formatTimeMark(item.raw)
    else if (item.raw !== null) rawText = `${formatNumber(item.raw, ITEM_DEFINITIONS[item.key].decimals)} ${item.unit}`

    lines.push(`${item.label}：${rawText} → ${formatScore(item.score)} 分${item.bonus ? `（附加 +${item.bonus}）` : ''}`)
  }

  lines.push(
    '',
    `标准分：${formatOneDecimal(current.standardScore)} / 100`,
    `附加分：+${formatOneDecimal(current.bonusScore)} / 20`,
    `总分：${formatOneDecimal(current.totalScore)} / 120`,
    `等级：${GRADE_META[current.grade].label}`,
    '',
    '依据《国家学生体质健康标准（2014年修订）》计算，结果仅供参考，最终成绩以学校认定为准。',
  )

  return lines.join('\n')
}

async function copySummary() {
  const text = buildSummary()
  if (!text) return

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }

    toast.add({
      title: '已复制成绩摘要',
      description: '可以直接粘贴到聊天或文档里。',
      color: 'success',
      icon: 'i-lucide-copy',
    })
  } catch {
    toast.add({
      title: '复制失败',
      description: '请手动选择页面上的成绩内容复制。',
      color: 'error',
      icon: 'i-lucide-circle-alert',
    })
  }
}

function printSummary() {
  window.print()
}

const exampleHint = computed(() => `示例：175cm / 68kg / 肺活量 4200 / 50米 7.4 / 体前屈 15 / 跳远 245 / 引体 12 / 1000米 ${formatDuration(245)}`)
</script>

<template>
  <div class="pb-20 lg:pb-4">
    <section class="relative overflow-hidden border-b border-default print:hidden">
      <div class="pointer-events-none absolute -top-32 right-0 size-[28rem] rounded-full bg-primary/10 blur-3xl" />
      <div class="pointer-events-none absolute -bottom-40 left-1/3 size-80 rounded-full bg-info/5 blur-3xl" />

      <UContainer class="relative py-10 sm:py-14 lg:py-16">
        <div class="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div class="max-w-3xl">
            <UBadge
              color="primary"
              variant="subtle"
              size="sm"
              icon="i-lucide-badge-check"
            >
              2014 国家标准 · 大学生版
            </UBadge>

            <h1 class="mt-4 text-4xl font-bold tracking-tight text-highlighted sm:text-5xl">
              大学生体测<br class="sm:hidden">成绩计算器
            </h1>

            <p class="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              输入 7 项体测成绩，实时得到单项分、加权标准分、附加分、总分和等级。
              严格按国标查表，每个数字都能解释。
            </p>

            <div class="mt-6 flex flex-wrap items-center gap-3">
              <UButton
                size="xl"
                color="primary"
                icon="i-lucide-calculator"
                label="开始计算"
                @click="scrollToCalculator"
              />
              <UButton
                size="xl"
                color="neutral"
                variant="subtle"
                to="/standards"
                trailing-icon="i-lucide-arrow-right"
                label="查看评分标准"
              />
            </div>

            <div class="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
              <span class="inline-flex items-center gap-1.5">
                <UIcon
                  name="i-lucide-list-checks"
                  class="size-3.5 text-primary"
                />
                7 项指标
              </span>
              <span class="inline-flex items-center gap-1.5">
                <UIcon
                  name="i-lucide-gauge"
                  class="size-3.5 text-primary"
                />
                满分 120
              </span>
              <span class="inline-flex items-center gap-1.5">
                <UIcon
                  name="i-lucide-shield-check"
                  class="size-3.5 text-primary"
                />
                数据不出本机
              </span>
            </div>
          </div>

          <div class="relative hidden lg:block">
            <div class="absolute -inset-3 rounded-3xl bg-primary/10 blur-2xl" />
            <div class="relative rounded-2xl border border-default bg-default/80 p-5 shadow-xl shadow-primary/5 backdrop-blur">
              <div class="flex items-center justify-between">
                <p class="text-xs font-medium text-muted">
                  评分构成
                </p>
                <UBadge
                  color="neutral"
                  variant="subtle"
                  size="sm"
                  label="满分 120"
                />
              </div>

              <div class="mt-4 space-y-2.5">
                <div
                  v-for="row in weightRows"
                  :key="row.key"
                  class="flex items-center justify-between text-xs"
                >
                  <span class="text-default">{{ row.label }}</span>
                  <span class="font-medium tabular-nums text-muted">{{ row.weight }}%</span>
                </div>
              </div>

              <USeparator class="my-4" />

              <div class="space-y-1.5 text-xs text-muted">
                <p>标准分 = Σ（单项得分 × 权重）</p>
                <p>总分 = 标准分 + 附加分</p>
              </div>
              <p class="mt-3 text-2xl font-bold tracking-tight text-highlighted">
                100 <span class="text-sm font-medium text-muted">+ 20</span>
                <span class="text-sm font-medium text-muted"> = 120</span>
              </p>
            </div>
          </div>
        </div>
      </UContainer>
    </section>

    <UContainer class="py-8 sm:py-10">
      <div
        id="calculator"
        class="scroll-mt-24"
      >
        <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_23rem] xl:gap-8">
          <div class="min-w-0 space-y-6">
            <ProfileFields
              :profile="draft.profile"
              :inputs="draft.inputs"
              :bmi-item="bmiItem"
              :bmi="result.bmi"
              class="print:hidden"
              @update:gender="draft.profile.gender = $event"
              @update:year="draft.profile.year = $event"
              @update:height="draft.inputs.heightCm = $event"
              @update:weight="draft.inputs.weightKg = $event"
            />

            <UCard
              class="print:hidden"
              :ui="{ body: 'p-5 sm:p-6' }"
            >
              <template #header>
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 class="text-base font-semibold text-highlighted">
                      测试项目
                    </h2>
                    <p class="mt-1 text-sm text-muted">
                      录入后立即计分；空白或格式错误不会计算总分
                    </p>
                  </div>
                  <div class="flex items-center gap-1">
                    <UButton
                      color="primary"
                      variant="ghost"
                      size="sm"
                      icon="i-lucide-sparkles"
                      label="填入示例"
                      @click="onFillExample"
                    />
                    <UButton
                      color="neutral"
                      variant="ghost"
                      size="sm"
                      icon="i-lucide-eraser"
                      label="重置"
                      @click="onReset"
                    />
                  </div>
                </div>
              </template>

              <div class="divide-y divide-default">
                <ItemField
                  v-for="metric in metricItems"
                  :key="metric.key"
                  :item-key="metric.key"
                  :item="metric.item"
                  :model-value="getItemInput(metric.key)"
                  :gender="draft.profile.gender"
                  @update:model-value="setItemInput(metric.key, $event)"
                />
              </div>

              <template #footer>
                <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p class="text-[11px] leading-relaxed text-muted">
                    成绩按项目规定精度录入；多填的小数会四舍五入后查表。
                  </p>
                  <UButton
                    to="/guide"
                    color="neutral"
                    variant="link"
                    size="sm"
                    trailing-icon="i-lucide-arrow-right"
                    label="计算说明"
                    class="self-start px-0 sm:self-auto"
                  />
                </div>
              </template>
            </UCard>

            <div class="rounded-xl border border-dashed border-default bg-elevated/20 px-4 py-3 text-xs leading-relaxed text-muted print:hidden">
              <span class="font-medium text-default">示例数据：</span>
              {{ exampleHint }}
            </div>
          </div>

          <div
            id="score-summary"
            class="scroll-mt-24 print:mx-auto print:w-full print:max-w-2xl"
          >
            <ScoreSummary
              :result="result"
              :history-count="historyCount"
              @save="onSave"
              @copy="copySummary"
              @print="printSummary"
              @history="historyOpen = true"
            />
          </div>
        </div>
      </div>
    </UContainer>

    <UContainer class="pb-12 sm:pb-16 print:hidden">
      <div class="rounded-2xl border border-default bg-elevated/20 p-5 sm:p-7">
        <div class="grid gap-6 lg:grid-cols-[1.15fr_1fr_1fr]">
          <div>
            <div class="flex items-center gap-2">
              <span class="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                <UIcon
                  name="i-lucide-calculator"
                  class="size-4"
                />
              </span>
              <h2 class="text-sm font-semibold text-highlighted">
                怎么算
              </h2>
            </div>
            <p class="mt-3 text-sm leading-relaxed text-muted">
              标准分满分 100，由 7 个单项得分乘以权重后相加；附加分满分 20，只对男生引体向上、1000 米和女生仰卧起坐、800 米生效。总分最高 120。
            </p>
            <div class="mt-3 flex flex-wrap gap-1.5">
              <UBadge
                v-for="row in weightRows"
                :key="row.key"
                :label="`${row.label} ${row.weight}%`"
                color="neutral"
                variant="subtle"
                size="sm"
              />
            </div>
          </div>

          <div>
            <div class="flex items-center gap-2">
              <span class="grid size-8 place-items-center rounded-lg bg-info/10 text-info">
                <UIcon
                  name="i-lucide-award"
                  class="size-4"
                />
              </span>
              <h2 class="text-sm font-semibold text-highlighted">
                等级区间
              </h2>
            </div>
            <div class="mt-3 space-y-2">
              <div
                v-for="grade in gradeRows"
                :key="grade.label"
                class="flex items-center justify-between gap-3 text-sm"
              >
                <UBadge
                  :label="grade.label"
                  :color="grade.color"
                  variant="subtle"
                  size="sm"
                />
                <span class="text-xs tabular-nums text-muted">{{ grade.description }}</span>
              </div>
            </div>
          </div>

          <div>
            <div class="flex items-center gap-2">
              <span class="grid size-8 place-items-center rounded-lg bg-success/10 text-success">
                <UIcon
                  name="i-lucide-sparkles"
                  class="size-4"
                />
              </span>
              <h2 class="text-sm font-semibold text-highlighted">
                附加分
              </h2>
            </div>
            <p class="mt-3 text-sm leading-relaxed text-muted">
              单项达到 100 分后，超过满分标准的次数或秒数按官方加分表折算，每项最多 +10 分。附加分会直接计入总分，也可能影响最终等级。
            </p>
            <UButton
              to="/standards"
              color="neutral"
              variant="link"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
              label="查看完整评分表与加分表"
              class="mt-2 px-0"
            />
          </div>
        </div>

        <USeparator class="my-5" />

        <div class="flex flex-col gap-2 text-[11px] leading-relaxed text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            数据依据：教育部《国家学生体质健康标准（2014年修订）》（教体艺〔2014〕5号）。
          </p>
          <p class="shrink-0">
            非官方工具 · 结果仅供参考 · 最终以学校认定为准
          </p>
        </div>
      </div>
    </UContainer>

    <div
      v-if="result.isComplete && result.grade"
      class="fixed inset-x-0 bottom-0 z-40 border-t border-default bg-default/95 px-4 py-3 backdrop-blur lg:hidden print:hidden"
    >
      <div class="mx-auto flex max-w-2xl items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <span class="text-2xl font-bold tabular-nums text-highlighted">
            {{ formatTotal(result.totalScore) }}
          </span>
          <span class="text-[11px] text-muted">/ 120</span>
          <UBadge
            :label="GRADE_META[result.grade].label"
            :color="GRADE_META[result.grade].color"
            variant="subtle"
            size="sm"
          />
        </div>
        <UButton
          size="sm"
          color="primary"
          icon="i-lucide-arrow-up"
          label="查看成绩单"
          @click="scrollToSummary"
        />
      </div>
    </div>

    <HistoryDrawer
      v-model:open="historyOpen"
      :records="records"
      @load="onLoadRecord"
      @remove="onRemoveRecord"
      @clear="onClearHistory"
    />
  </div>
</template>
