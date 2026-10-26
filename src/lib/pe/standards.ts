import type {
  BmiCategory,
  BonusRule,
  Gender,
  GradeBand,
  ItemDefinition,
  ItemKey,
  ItemStandard,
  ProfileKey,
  ScoreRow,
} from './types'

export const STANDARD_NAME = '国家学生体质健康标准（2014年修订）'
export const STANDARD_VERSION = '2014-rev'
export const SOURCE_URL
  = 'https://hudong.moe.gov.cn/jyb_xxgk/xxgk/neirong/fenlei/sxml_twyjy/twyjy_tyws/tyws_xgzc/201407/t20140708_171692.html'

export const SCORED_ITEM_KEYS = [
  'vitalCapacity',
  'sprint50',
  'sitAndReach',
  'standingLongJump',
  'strength',
  'endurance',
] as const

export type ScoredItemKey = (typeof SCORED_ITEM_KEYS)[number]

export const ITEM_ORDER: readonly ItemKey[] = [
  'bmi',
  'vitalCapacity',
  'sprint50',
  'sitAndReach',
  'standingLongJump',
  'strength',
  'endurance',
]

export const WEIGHTS: Record<ItemKey, number> = {
  bmi: 15,
  vitalCapacity: 15,
  sprint50: 20,
  sitAndReach: 10,
  standingLongJump: 10,
  strength: 10,
  endurance: 20,
}

export const ITEM_DEFINITIONS: Record<ItemKey, ItemDefinition> = {
  bmi: {
    key: 'bmi',
    label: '体重指数',
    shortLabel: 'BMI',
    unit: 'kg/m²',
    weight: 15,
    direction: 'category',
    decimals: 1,
    min: 10,
    max: 60,
    step: 0.1,
    placeholder: '自动计算',
    description: 'BMI = 体重 ÷ 身高²，保留 1 位小数后分档',
    icon: 'i-lucide-scale',
  },
  vitalCapacity: {
    key: 'vitalCapacity',
    label: '肺活量',
    shortLabel: '肺活量',
    unit: 'mL',
    weight: 15,
    direction: 'higher',
    decimals: 0,
    min: 500,
    max: 9999,
    step: 1,
    placeholder: '如 4200',
    description: '测试仪器读数，单位毫升',
    icon: 'i-lucide-wind',
  },
  sprint50: {
    key: 'sprint50',
    label: '50 米跑',
    shortLabel: '50 米',
    unit: '秒',
    weight: 20,
    direction: 'lower',
    decimals: 1,
    min: 5,
    max: 20,
    step: 0.1,
    placeholder: '如 7.4',
    description: '保留 1 位小数，数值越小越好',
    icon: 'i-lucide-timer',
  },
  sitAndReach: {
    key: 'sitAndReach',
    label: '坐位体前屈',
    shortLabel: '体前屈',
    unit: '厘米',
    weight: 10,
    direction: 'higher',
    decimals: 1,
    min: -30,
    max: 50,
    step: 0.1,
    placeholder: '如 15.2',
    description: '保留 1 位小数，可为负数',
    icon: 'i-lucide-move-horizontal',
  },
  standingLongJump: {
    key: 'standingLongJump',
    label: '立定跳远',
    shortLabel: '跳远',
    unit: '厘米',
    weight: 10,
    direction: 'higher',
    decimals: 0,
    min: 50,
    max: 400,
    step: 1,
    placeholder: '如 245',
    description: '取整数厘米，数值越大越好',
    icon: 'i-lucide-arrow-up-right',
  },
  strength: {
    key: 'strength',
    label: '引体向上 / 仰卧起坐',
    shortLabel: '力量',
    unit: '次',
    weight: 10,
    direction: 'higher',
    decimals: 0,
    min: 0,
    max: 100,
    step: 1,
    placeholder: '如 12',
    description: '男生引体向上，女生 1 分钟仰卧起坐',
    icon: 'i-lucide-dumbbell',
  },
  endurance: {
    key: 'endurance',
    label: '1000 米 / 800 米',
    shortLabel: '耐力',
    unit: '分′秒″',
    weight: 20,
    direction: 'lower',
    decimals: 0,
    min: 90,
    max: 900,
    step: 1,
    placeholder: '如 4:05',
    description: '男生 1000 米，女生 800 米，按分秒录入',
    icon: 'i-lucide-heart-pulse',
  },
}

/** Official score steps, kept in descending order for table rendering. */
export const SCORE_STEPS = [
  100, 95, 90, 85, 80, 78, 76, 74, 72, 70, 68, 66, 64, 62, 60, 50, 40, 30, 20, 10,
] as const

type RawTableRow = readonly [
  score: number,
  maleLower: number | null,
  maleUpper: number | null,
  femaleLower: number | null,
  femaleUpper: number | null,
]

function buildRows(raw: readonly RawTableRow[]): Record<ProfileKey, readonly ScoreRow[]> {
  const rows: Record<ProfileKey, ScoreRow[]> = {
    'male-lower': [],
    'male-upper': [],
    'female-lower': [],
    'female-upper': [],
  }

  for (const [score, maleLower, maleUpper, femaleLower, femaleUpper] of raw) {
    if (maleLower !== null) rows['male-lower'].push({ score, threshold: maleLower })
    if (maleUpper !== null) rows['male-upper'].push({ score, threshold: maleUpper })
    if (femaleLower !== null) rows['female-lower'].push({ score, threshold: femaleLower })
    if (femaleUpper !== null) rows['female-upper'].push({ score, threshold: femaleUpper })
  }

  return rows
}

/** 表1-3 / 1-4 肺活量（毫升） */
const VITAL_CAPACITY_ROWS = buildRows([
  [100, 5040, 5140, 3400, 3450],
  [95, 4920, 5020, 3350, 3400],
  [90, 4800, 4900, 3300, 3350],
  [85, 4550, 4650, 3150, 3200],
  [80, 4300, 4400, 3000, 3050],
  [78, 4180, 4280, 2900, 2950],
  [76, 4060, 4160, 2800, 2850],
  [74, 3940, 4040, 2700, 2750],
  [72, 3820, 3920, 2600, 2650],
  [70, 3700, 3800, 2500, 2550],
  [68, 3580, 3680, 2400, 2450],
  [66, 3460, 3560, 2300, 2350],
  [64, 3340, 3440, 2200, 2250],
  [62, 3220, 3320, 2100, 2150],
  [60, 3100, 3200, 2000, 2050],
  [50, 2940, 3030, 1960, 2010],
  [40, 2780, 2860, 1920, 1970],
  [30, 2620, 2690, 1880, 1930],
  [20, 2460, 2520, 1840, 1890],
  [10, 2300, 2350, 1800, 1850],
])

/** 表3 50 米跑（秒） */
const SPRINT_50_ROWS = buildRows([
  [100, 6.7, 6.6, 7.5, 7.4],
  [95, 6.8, 6.7, 7.6, 7.5],
  [90, 6.9, 6.8, 7.7, 7.6],
  [85, 7.0, 6.9, 8.0, 7.9],
  [80, 7.1, 7.0, 8.3, 8.2],
  [78, 7.3, 7.2, 8.5, 8.4],
  [76, 7.5, 7.4, 8.7, 8.6],
  [74, 7.7, 7.6, 8.9, 8.8],
  [72, 7.9, 7.8, 9.1, 9.0],
  [70, 8.1, 8.0, 9.3, 9.2],
  [68, 8.3, 8.2, 9.5, 9.4],
  [66, 8.5, 8.4, 9.7, 9.6],
  [64, 8.7, 8.6, 9.9, 9.8],
  [62, 8.9, 8.8, 10.1, 10.0],
  [60, 9.1, 9.0, 10.3, 10.2],
  [50, 9.3, 9.2, 10.5, 10.4],
  [40, 9.5, 9.4, 10.7, 10.6],
  [30, 9.7, 9.6, 10.9, 10.8],
  [20, 9.9, 9.8, 11.1, 11.0],
  [10, 10.1, 10.0, 11.3, 11.2],
])

/** 表4 坐位体前屈（厘米） */
const SIT_AND_REACH_ROWS = buildRows([
  [100, 24.9, 25.1, 25.8, 26.3],
  [95, 23.1, 23.3, 24.0, 24.4],
  [90, 21.3, 21.5, 22.2, 22.4],
  [85, 19.5, 19.9, 20.6, 21.0],
  [80, 17.7, 18.2, 19.0, 19.5],
  [78, 16.3, 16.8, 17.7, 18.2],
  [76, 14.9, 15.4, 16.4, 16.9],
  [74, 13.5, 14.0, 15.1, 15.6],
  [72, 12.1, 12.6, 13.8, 14.3],
  [70, 10.7, 11.2, 12.5, 13.0],
  [68, 9.3, 9.8, 11.2, 11.7],
  [66, 7.9, 8.4, 9.9, 10.4],
  [64, 6.5, 7.0, 8.6, 9.1],
  [62, 5.1, 5.6, 7.3, 7.8],
  [60, 3.7, 4.2, 6.0, 6.5],
  [50, 2.7, 3.2, 5.2, 5.7],
  [40, 1.7, 2.2, 4.4, 4.9],
  [30, 0.7, 1.2, 3.6, 4.1],
  [20, -0.3, 0.2, 2.8, 3.3],
  [10, -1.3, -0.8, 2.0, 2.5],
])

/** 表5 立定跳远（厘米） */
const STANDING_LONG_JUMP_ROWS = buildRows([
  [100, 273, 275, 207, 208],
  [95, 268, 270, 201, 202],
  [90, 263, 265, 195, 196],
  [85, 256, 258, 188, 189],
  [80, 248, 250, 181, 182],
  [78, 244, 246, 178, 179],
  [76, 240, 242, 175, 176],
  [74, 236, 238, 172, 173],
  [72, 232, 234, 169, 170],
  [70, 228, 230, 166, 167],
  [68, 224, 226, 163, 164],
  [66, 220, 222, 160, 161],
  [64, 216, 218, 157, 158],
  [62, 212, 214, 154, 155],
  [60, 208, 210, 151, 152],
  [50, 203, 205, 146, 147],
  [40, 198, 200, 141, 142],
  [30, 193, 195, 136, 137],
  [20, 188, 190, 131, 132],
  [10, 183, 185, 126, 127],
])

/** 表6 引体向上（男）/ 1 分钟仰卧起坐（女）（次） */
const STRENGTH_ROWS = buildRows([
  [100, 19, 20, 56, 57],
  [95, 18, 19, 54, 55],
  [90, 17, 18, 52, 53],
  [85, 16, 17, 49, 50],
  [80, 15, 16, 46, 47],
  [78, null, null, 44, 45],
  [76, 14, 15, 42, 43],
  [74, null, null, 40, 41],
  [72, 13, 14, 38, 39],
  [70, null, null, 36, 37],
  [68, 12, 13, 34, 35],
  [66, null, null, 32, 33],
  [64, 11, 12, 30, 31],
  [62, null, null, 28, 29],
  [60, 10, 11, 26, 27],
  [50, 9, 10, 24, 25],
  [40, 8, 9, 22, 23],
  [30, 7, 8, 20, 21],
  [20, 6, 7, 18, 19],
  [10, 5, 6, 16, 17],
])

/** 表7 1000 米跑（男）/ 800 米跑（女）（秒） */
const ENDURANCE_ROWS = buildRows([
  [100, 197, 195, 198, 196],
  [95, 202, 200, 204, 202],
  [90, 207, 205, 210, 208],
  [85, 214, 212, 217, 215],
  [80, 222, 220, 224, 222],
  [78, 227, 225, 229, 227],
  [76, 232, 230, 234, 232],
  [74, 237, 235, 239, 237],
  [72, 242, 240, 244, 242],
  [70, 247, 245, 249, 247],
  [68, 252, 250, 254, 252],
  [66, 257, 255, 259, 257],
  [64, 262, 260, 264, 262],
  [62, 267, 265, 269, 267],
  [60, 272, 270, 274, 272],
  [50, 292, 290, 284, 282],
  [40, 312, 310, 294, 292],
  [30, 332, 330, 304, 302],
  [20, 352, 350, 314, 312],
  [10, 372, 370, 324, 322],
])

export const ITEM_STANDARDS: Record<ScoredItemKey, ItemStandard> = {
  vitalCapacity: {
    key: 'vitalCapacity',
    direction: 'higher',
    weight: WEIGHTS.vitalCapacity,
    rows: VITAL_CAPACITY_ROWS,
  },
  sprint50: {
    key: 'sprint50',
    direction: 'lower',
    weight: WEIGHTS.sprint50,
    rows: SPRINT_50_ROWS,
  },
  sitAndReach: {
    key: 'sitAndReach',
    direction: 'higher',
    weight: WEIGHTS.sitAndReach,
    rows: SIT_AND_REACH_ROWS,
  },
  standingLongJump: {
    key: 'standingLongJump',
    direction: 'higher',
    weight: WEIGHTS.standingLongJump,
    rows: STANDING_LONG_JUMP_ROWS,
  },
  strength: {
    key: 'strength',
    direction: 'higher',
    weight: WEIGHTS.strength,
    rows: STRENGTH_ROWS,
  },
  endurance: {
    key: 'endurance',
    direction: 'lower',
    weight: WEIGHTS.endurance,
    rows: ENDURANCE_ROWS,
  },
}

/** 表1-1 / 1-2 体重指数分档 */
export const BMI_CATEGORIES: Record<Gender, readonly BmiCategory[]> = {
  male: [
    { label: '低体重', score: 80, min: null, max: 17.8 },
    { label: '正常', score: 100, min: 17.9, max: 23.9 },
    { label: '超重', score: 80, min: 24.0, max: 27.9 },
    { label: '肥胖', score: 60, min: 28.0, max: null },
  ],
  female: [
    { label: '低体重', score: 80, min: null, max: 17.1 },
    { label: '正常', score: 100, min: 17.2, max: 23.9 },
    { label: '超重', score: 80, min: 24.0, max: 27.9 },
    { label: '肥胖', score: 60, min: 28.0, max: null },
  ],
}

function buildBonusRules(values: readonly number[]): readonly BonusRule[] {
  return values.map((value, index) => ({ bonus: index + 1, value }))
}

const MALE_STRENGTH_BONUS = buildBonusRules([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
const FEMALE_STRENGTH_BONUS = buildBonusRules([2, 4, 6, 7, 8, 9, 10, 11, 12, 13])
const MALE_ENDURANCE_BONUS = buildBonusRules([4, 8, 12, 16, 20, 23, 26, 29, 32, 35])
const FEMALE_ENDURANCE_BONUS = buildBonusRules([5, 10, 15, 20, 25, 30, 35, 40, 45, 50])

/** 加分指标评分表（表 2-1 / 2-2） */
export const BONUS_RULES: Record<'strength' | 'endurance', Record<ProfileKey, readonly BonusRule[]>> = {
  strength: {
    'male-lower': MALE_STRENGTH_BONUS,
    'male-upper': MALE_STRENGTH_BONUS,
    'female-lower': FEMALE_STRENGTH_BONUS,
    'female-upper': FEMALE_STRENGTH_BONUS,
  },
  endurance: {
    'male-lower': MALE_ENDURANCE_BONUS,
    'male-upper': MALE_ENDURANCE_BONUS,
    'female-lower': FEMALE_ENDURANCE_BONUS,
    'female-upper': FEMALE_ENDURANCE_BONUS,
  },
}

export const GRADE_THRESHOLDS = {
  excellent: 90,
  good: 80,
  pass: 60,
} as const

export const MAX_STANDARD_SCORE = 100
export const MAX_BONUS_SCORE = 20
export const MAX_TOTAL_SCORE = 120

export function getGradeBand(year: number): GradeBand {
  return year <= 2 ? 'lower' : 'upper'
}

export function getProfileKey(gender: Gender, year: number): ProfileKey {
  return `${gender}-${getGradeBand(year)}` as ProfileKey
}

export function getItemLabel(key: ItemKey, gender: Gender): string {
  if (key === 'strength') return gender === 'male' ? '引体向上' : '1 分钟仰卧起坐'
  if (key === 'endurance') return gender === 'male' ? '1000 米跑' : '800 米跑'
  return ITEM_DEFINITIONS[key].label
}

export function getItemUnit(key: ItemKey): string {
  if (key === 'strength') return '次'
  if (key === 'endurance') return '分′秒″'
  return ITEM_DEFINITIONS[key].unit
}

export function getItemDescription(key: ItemKey, gender: Gender): string {
  if (key === 'strength') {
    return gender === 'male'
      ? '引体向上次数，达到 10 次以上才进入及格档'
      : '1 分钟仰卧起坐次数，按完成次数计分'
  }
  if (key === 'endurance') {
    return gender === 'male'
      ? '1000 米跑，按分秒录入，用时越短越好'
      : '800 米跑，按分秒录入，用时越短越好'
  }
  return ITEM_DEFINITIONS[key].description
}

export function getScoreBand(score: number): {
  label: string
  color: 'success' | 'info' | 'warning' | 'error'
} {
  if (score >= 90) return { label: '优秀', color: 'success' }
  if (score >= 80) return { label: '良好', color: 'info' }
  if (score >= 60) return { label: '及格', color: 'warning' }
  return { label: '不及格', color: 'error' }
}

export interface StandardMatrixRow {
  score: number
  values: Partial<Record<ScoredItemKey, number>>
}

export function getStandardMatrix(gender: Gender, band: GradeBand): StandardMatrixRow[] {
  const profileKey = `${gender}-${band}` as ProfileKey

  return SCORE_STEPS.map((score) => {
    const values: Partial<Record<ScoredItemKey, number>> = {}

    for (const key of SCORED_ITEM_KEYS) {
      const row = ITEM_STANDARDS[key].rows[profileKey].find(item => item.score === score)
      if (row) values[key] = row.threshold
    }

    return { score, values }
  })
}

export function isScoredItemKey(key: ItemKey): key is ScoredItemKey {
  return key !== 'bmi'
}
