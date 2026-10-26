# 大学生体测成绩计算器

一个按《国家学生体质健康标准（2014年修订）》实时计算大学生体测成绩的纯前端工具。

输入身高体重和 6 个体测项目，立即得到单项得分、加权标准分、附加分、总分和等级，并给出每个数字的计算依据。没有账号、没有后端，成绩只保存在本机浏览器。

## 功能

- **7 项指标**：BMI、肺活量、50 米跑、坐位体前屈、立定跳远、引体向上/1 分钟仰卧起坐、1000 米/800 米跑。
- **实时计分**：单项得分、权重、加权分、标准分、附加分、总分和等级同步更新。
- **严格查表**：按 2014 国标评分表计算，不做线性插值；介于两档之间就低取档。
- **附加分**：男生引体向上、1000 米，女生仰卧起坐、800 米，每项最多 +10，总分最高 120。
- **缺项保护**：缺项或格式错误时不估算总分，只显示完成进度和错误提示。
- **完整评分表**：男生/女生、大一·大二/大三·大四四套标准，以及 BMI 分档和附加分表。
- **成绩单**：分数环、等级区间、单项雷达图、优先提分提示。
- **本地历史**：最多保存 30 条成绩，可载入、删除、清空。
- **分享与打印**：一键复制成绩摘要，或打印一页成绩单。
- **响应式与深色模式**：手机、平板、桌面均可用。

## 技术栈

- Vue 3 + TypeScript
- Vite 8
- Nuxt UI 4
- Tailwind CSS 4
- Vue Router 5（文件路由）
- localStorage（草稿 + 历史）
- 原生 SVG（分数环、雷达图，无图表依赖）

## 开发

```bash
pnpm install
pnpm dev
```

默认开发地址：`http://localhost:5173`。

## 可用命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生产构建，输出到 `dist/` |
| `pnpm preview` | 预览生产构建 |
| `pnpm lint` | ESLint 检查 |
| `pnpm typecheck` | vue-tsc 类型检查 |
| `pnpm test` | 评分引擎数据与边界测试（19 个用例） |

## 计算口径

| 项目 | 权重 |
| --- | --- |
| 体重指数（BMI） | 15% |
| 肺活量 | 15% |
| 50 米跑 | 20% |
| 坐位体前屈 | 10% |
| 立定跳远 | 10% |
| 引体向上（男）/ 1 分钟仰卧起坐（女） | 10% |
| 1000 米（男）/ 800 米（女） | 20% |

- **标准分** = Σ（单项得分 × 权重），满分 100。
- **总分** = 标准分 + 附加分，满分 120。
- **等级**：≥90 优秀；80–89.9 良好；60–79.9 及格；≤59.9 不及格。
- 低于官方评分表最低档（10 分）时按 0 分计。
- BMI 先四舍五入到 1 位小数，再分档；总分保留 1 位小数，等级按四舍五入后的总分判断。
- 附加分只对达到 100 分的上述四项指标生效。

更完整的规则和常见问题见应用内 `/guide` 页面。

## 数据来源

评分表、权重、等级和附加分规则来自教育部《国家学生体质健康标准（2014年修订）》（教体艺〔2014〕5号）：

<https://hudong.moe.gov.cn/jyb_xxgk/xxgk/neirong/fenlei/sxml_twyjy/twyjy_tyws/tyws_xgzc/201407/t20140708_171692.html>

数据在 `src/lib/pe/standards.ts` 中维护，并附有官方表号注释。评分表已对照多所高校公开版本核对。

## 项目结构

```text
src/
  lib/pe/
    types.ts        # 类型定义
    standards.ts    # 评分表、BMI 分档、附加分表、权重
    scoring.ts      # 查表、BMI、附加分、总分、等级（纯函数）
    format.ts       # 时间、数字、日期格式化
    grade-meta.ts   # 等级文案与样式
  composables/
    usePeCalculator.ts  # 表单状态 + localStorage 草稿
    usePeHistory.ts     # 历史记录
  components/pe/
    ProfileFields.vue   # 性别、年级、身高体重
    ItemField.vue       # 单项录入与实时得分
    DurationField.vue   # 分/秒录入
    ScoreSummary.vue    # 成绩单
    ScoreRing.vue       # 分数环
    ScoreRadar.vue      # 单项雷达图
    StandardsTable.vue  # 完整评分表
    HistoryDrawer.vue   # 历史成绩抽屉
    BrandLogo.vue
  pages/
    index.vue       # 计算器
    standards.vue   # 评分标准
    guide.vue       # 计算说明与 FAQ
scripts/
  test-scoring.mjs  # 评分引擎测试
```

## 部署

构建产物是静态文件，可部署到 Vercel、Netlify 或任意静态托管。由于使用 history 路由，需要配置 SPA 回退，确保直接访问 `/standards` 或 `/guide` 不会 404：

- Vercel：仓库内的 `vercel.json` 已配置。
- Netlify：`public/_redirects` 已配置。
- 其他平台：把所有未知路径回退到 `index.html`。

## 免责声明

本项目不是教育部官方产品，也不代表任何学校。评分结果仅供核对参考；免测、缓测、补测、评优和毕业认定等要求因校而异，请以学校体质测试管理部门的通知为准。
