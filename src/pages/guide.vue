<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { GRADE_META, GRADE_ORDER } from '../lib/pe/grade-meta'
import { ITEM_DEFINITIONS, ITEM_ORDER, SOURCE_URL, STANDARD_NAME } from '../lib/pe/standards'
import { formatNumber } from '../lib/pe/format'

useHead({
  title: '体测计算说明与常见问题｜体测计算器',
  meta: [
    {
      name: 'description',
      content: '了解大学生体测计算器的计算规则：单项权重、标准分与附加分、等级区间、BMI 取整、查表方式和常见问题。',
    },
  ],
})

const gradeRows = GRADE_ORDER.map(grade => GRADE_META[grade])

const exampleRows = [
  { label: 'BMI', raw: '22.2', score: 100, weight: 15, weighted: 15.0 },
  { label: '肺活量', raw: '4200 mL', score: 78, weight: 15, weighted: 11.7 },
  { label: '50 米跑', raw: '7.4 秒', score: 76, weight: 20, weighted: 15.2 },
  { label: '坐位体前屈', raw: '15.0 厘米', score: 76, weight: 10, weighted: 7.6 },
  { label: '立定跳远', raw: '245 厘米', score: 78, weight: 10, weighted: 7.8 },
  { label: '引体向上', raw: '12 次', score: 68, weight: 10, weighted: 6.8 },
  { label: '1000 米跑', raw: '4:05', score: 70, weight: 20, weighted: 14.0 },
]

const faqs = [
  {
    question: '为什么总分不是 7 项得分的简单平均？',
    answer: '因为 7 个项目的权重不同：BMI 15%、肺活量 15%、50 米 20%、坐位体前屈 10%、立定跳远 10%、力量 10%、耐力跑 20%。标准分按权重加权求和，满分 100。',
  },
  {
    question: '成绩刚好在两条标准之间，怎么取分？',
    answer: '本工具严格按官方评分表查表，不做线性插值：达到哪一档的门槛，就取该档分数；介于两档之间时按较低档计分。例如 50 米 7.4 秒，介于 7.3 秒（78 分）和 7.5 秒（76 分）之间，取 76 分。',
  },
  {
    question: '低于官方表最低一档（10 分）怎么算？',
    answer: '官方评分表最低只列到 10 分。本计算器采用常见做法：低于最低档按 0 分计，并在单项结果中标注。不同学校系统可能按 10 分兜底，如与学校结果不一致，请以学校认定为准。',
  },
  {
    question: 'BMI 刚好是 23.95 这类边界值，算正常还是超重？',
    answer: '本工具先将 BMI 四舍五入到 1 位小数，再按分档表判断。23.95 会显示为 24.0，进入超重档（80 分）；女生正常上限同样是 23.9。',
  },
  {
    question: '附加分怎么加？会改变等级吗？',
    answer: '只有男生引体向上、1000 米和女生仰卧起坐、800 米有附加分。单项达到 100 分后，按官方加分表对超过的次数或减少的秒数加分，每项最多 +10 分，两项合计最多 +20 分。附加分直接计入总分，因此可能改变等级。',
  },
  {
    question: '缺一项还能先算个大概吗？',
    answer: '不能。缺项、格式错误或超出合理范围时，成绩单只显示完成进度和缺项提示，不计算总分，避免用不完整数据得出看似真实的等级。',
  },
  {
    question: '为什么和学校系统算出来的分数不一样？',
    answer: '常见原因包括：学校使用了不同的附表或补充规定、成绩录入精度不同、BMI 取整方式不同、低分兜底规则不同，或学校使用了补测/免测成绩。本工具依据 2014 年国标公开评分表，结果仅供核对参考。',
  },
  {
    question: '我的成绩会被上传吗？',
    answer: '不会。计算、草稿和历史记录都在本机浏览器完成，没有账号和后端。历史记录保存在 localStorage，可随时在「历史」中删除或清空。',
  },
]

const weightRows = ITEM_ORDER.map(key => ({
  key,
  label: ITEM_DEFINITIONS[key].shortLabel,
  weight: ITEM_DEFINITIONS[key].weight,
}))
</script>

<template>
  <div>
    <section class="border-b border-default bg-elevated/20">
      <UContainer class="py-8 sm:py-10">
        <div class="max-w-3xl">
          <UBadge
            color="primary"
            variant="subtle"
            size="sm"
            icon="i-lucide-info"
          >
            计算说明
          </UBadge>
          <h1 class="mt-4 text-3xl font-bold tracking-tight text-highlighted sm:text-4xl">
            这些分数是怎么算出来的
          </h1>
          <p class="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            这里说明单项权重、查表方式、附加分、等级边界和取整规则，方便你核对每一个数字。
          </p>
          <div class="mt-5 flex flex-wrap gap-2 print:hidden">
            <UButton
              to="/"
              color="primary"
              icon="i-lucide-calculator"
              label="去计算"
            />
            <UButton
              to="/standards"
              color="neutral"
              variant="subtle"
              icon="i-lucide-table-2"
              label="看评分表"
            />
          </div>
        </div>
      </UContainer>
    </section>

    <UContainer class="py-8 sm:py-10">
      <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] xl:gap-8">
        <div class="min-w-0 space-y-6">
          <UCard :ui="{ body: 'p-5 sm:p-6' }">
            <h2 class="text-lg font-semibold text-highlighted">
              1. 总分公式
            </h2>
            <div class="mt-4 space-y-3 rounded-xl bg-elevated/40 p-4 text-sm">
              <p>
                <span class="font-semibold text-highlighted">标准分</span>
                <span class="text-muted"> = Σ（单项得分 × 权重），满分 100</span>
              </p>
              <p>
                <span class="font-semibold text-highlighted">总分</span>
                <span class="text-muted"> = 标准分 + 附加分，满分 120</span>
              </p>
            </div>

            <div class="mt-4 grid gap-2 sm:grid-cols-2">
              <div
                v-for="row in weightRows"
                :key="row.key"
                class="flex items-center justify-between rounded-lg border border-default px-3 py-2 text-sm"
              >
                <span class="text-default">{{ row.label }}</span>
                <span class="font-semibold tabular-nums text-muted">{{ row.weight }}%</span>
              </div>
            </div>
          </UCard>

          <UCard :ui="{ body: 'p-5 sm:p-6' }">
            <h2 class="text-lg font-semibold text-highlighted">
              2. 查表与取整
            </h2>
            <div class="mt-3 space-y-3 text-sm leading-relaxed text-muted">
              <p>
                <strong class="text-default">不插值。</strong>
                官方评分表按档位给出阈值，计算器直接查表：高优指标（肺活量、跳远、次数等）达到或超过阈值即得该档分；低优指标（50 米、耐力跑）达到或快于阈值才得该档分。
              </p>
              <p>
                <strong class="text-default">精度。</strong>
                50 米和坐位体前屈保留 1 位小数，立定跳远、肺活量、次数取整数，耐力跑按秒计。多填的小数会先四舍五入到规定精度，再查表。
              </p>
              <p>
                <strong class="text-default">BMI。</strong>
                BMI = 体重（kg）÷ 身高²（m²），四舍五入到 1 位小数后分档。男生正常 17.9–23.9，女生正常 17.2–23.9。
              </p>
              <p>
                <strong class="text-default">总分与等级。</strong>
                标准分和总分保留 1 位小数，等级按四舍五入后的总分判断；59.9 与 60.0、79.9 与 80.0、89.9 与 90.0 等边界均按最终显示的总分处理。
              </p>
            </div>
          </UCard>

          <UCard :ui="{ body: 'p-5 sm:p-6' }">
            <h2 class="text-lg font-semibold text-highlighted">
              3. 等级与附加分
            </h2>

            <div class="mt-4 grid gap-2 sm:grid-cols-2">
              <div
                v-for="grade in gradeRows"
                :key="grade.label"
                class="flex items-center justify-between rounded-lg border border-default px-3 py-2.5"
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

            <USeparator class="my-4" />

            <p class="text-sm leading-relaxed text-muted">
              附加分只对男生引体向上、1000 米，女生 1 分钟仰卧起坐、800 米生效。单项达到 100 分后，男生引体向上每多 1 次、1000 米每快 4 秒（后续档位不同）加 1 分；女生仰卧起坐和 800 米按对应加分表折算。每项最多 +10 分，两项合计最多 +20 分。
            </p>
            <UButton
              to="/standards"
              color="neutral"
              variant="link"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
              label="查看完整附加分表"
              class="mt-2 px-0"
            />
          </UCard>

          <UCard :ui="{ body: 'p-5 sm:p-6' }">
            <h2 class="text-lg font-semibold text-highlighted">
              4. 一个手算样例
            </h2>
            <p class="mt-2 text-sm text-muted">
              男生 / 大二：175cm、68kg、肺活量 4200、50 米 7.4、体前屈 15.0、跳远 245、引体 12、1000 米 4:05。
            </p>
            <div class="mt-4 overflow-x-auto rounded-xl border border-default">
              <table class="w-full min-w-[480px] border-collapse text-sm">
                <thead>
                  <tr class="bg-elevated/60 text-xs text-muted">
                    <th class="border-b border-default px-3 py-2 text-left font-semibold">
                      项目
                    </th>
                    <th class="border-b border-default px-3 py-2 text-center font-semibold">
                      成绩
                    </th>
                    <th class="border-b border-default px-3 py-2 text-center font-semibold">
                      单项分
                    </th>
                    <th class="border-b border-default px-3 py-2 text-center font-semibold">
                      权重
                    </th>
                    <th class="border-b border-default px-3 py-2 text-right font-semibold">
                      加权
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in exampleRows"
                    :key="row.label"
                    class="border-b border-default/60 last:border-b-0"
                  >
                    <td class="px-3 py-2 text-default">
                      {{ row.label }}
                    </td>
                    <td class="px-3 py-2 text-center tabular-nums text-muted">
                      {{ row.raw }}
                    </td>
                    <td class="px-3 py-2 text-center font-medium tabular-nums text-highlighted">
                      {{ row.score }}
                    </td>
                    <td class="px-3 py-2 text-center tabular-nums text-muted">
                      {{ row.weight }}%
                    </td>
                    <td class="px-3 py-2 text-right tabular-nums text-default">
                      {{ formatNumber(row.weighted, 1) }}
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr class="bg-elevated/40">
                    <td
                      colspan="4"
                      class="px-3 py-2.5 text-right text-xs font-medium text-muted"
                    >
                      标准分
                    </td>
                    <td class="px-3 py-2.5 text-right text-sm font-bold tabular-nums text-highlighted">
                      78.1
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p class="mt-3 text-sm leading-relaxed text-muted">
              这组成绩没有触发附加分，总分 78.1，等级为<strong class="text-warning">及格</strong>。
            </p>
          </UCard>

          <UCard :ui="{ body: 'p-5 sm:p-6' }">
            <h2 class="text-lg font-semibold text-highlighted">
              5. 常见问题
            </h2>
            <div class="mt-4 divide-y divide-default">
              <details
                v-for="faq in faqs"
                :key="faq.question"
                class="group py-3 first:pt-0 last:pb-0"
              >
                <summary class="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-default">
                  <span>{{ faq.question }}</span>
                  <UIcon
                    name="i-lucide-chevron-down"
                    class="size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
                  />
                </summary>
                <p class="mt-2 text-sm leading-relaxed text-muted">
                  {{ faq.answer }}
                </p>
              </details>
            </div>
          </UCard>

          <UCard :ui="{ body: 'p-5 sm:p-6' }">
            <h2 class="text-lg font-semibold text-highlighted">
              6. 毕业成绩说明
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-muted">
              国标还规定了毕业时的成绩评定方式：毕业当年学年总分的 50% 与其他学年总分平均得分的 50% 之和。本工具当前按“单学年”计算；毕业成绩、补测、免测和评优要求请以学校通知为准。
            </p>
            <p class="mt-3 rounded-lg bg-warning/5 px-3 py-2 text-xs leading-relaxed text-warning ring ring-warning/15">
              注意：不同学校对毕业、评优的体测要求可能不同，本工具不对此作判断。
            </p>
          </UCard>
        </div>

        <aside class="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <UCard :ui="{ body: 'p-5' }">
            <h2 class="text-sm font-semibold text-highlighted">
              快速核对
            </h2>
            <div class="mt-3 space-y-2 text-xs text-muted">
              <p><span class="font-medium text-default">标准分满分：</span>100</p>
              <p><span class="font-medium text-default">附加分满分：</span>20</p>
              <p><span class="font-medium text-default">总分满分：</span>120</p>
              <p><span class="font-medium text-default">等级依据：</span>总分</p>
              <p><span class="font-medium text-default">查表方式：</span>不插值</p>
            </div>
            <USeparator class="my-4" />
            <p class="text-[11px] leading-relaxed text-muted">
              {{ STANDARD_NAME }}
            </p>
            <UButton
              :to="SOURCE_URL"
              target="_blank"
              color="neutral"
              variant="link"
              size="sm"
              trailing-icon="i-lucide-external-link"
              label="教育部原文"
              class="mt-2 px-0"
            />
          </UCard>

          <UCard
            :ui="{ body: 'p-5' }"
            variant="subtle"
          >
            <h2 class="text-sm font-semibold text-highlighted">
              非官方工具
            </h2>
            <p class="mt-2 text-[11px] leading-relaxed text-muted">
              本工具根据公开国标整理，不是教育部官方产品，也不代表任何学校。最终成绩、等级和毕业认定以学校体质测试管理部门为准。
            </p>
          </UCard>
        </aside>
      </div>
    </UContainer>
  </div>
</template>
