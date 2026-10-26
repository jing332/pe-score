import {
  BONUS_RULES,
  BMI_CATEGORIES,
  GRADE_THRESHOLDS,
  ITEM_DEFINITIONS,
  ITEM_ORDER,
  ITEM_STANDARDS,
  MAX_BONUS_SCORE,
  MAX_STANDARD_SCORE,
  WEIGHTS,
  getGradeBand,
  getItemLabel,
  getItemUnit,
  getProfileKey,
} from './standards'
import type { ScoredItemKey } from './standards'
import { formatDuration, formatNumber, round1, roundTo } from './format'
import type {
  BmiCategory,
  Gender,
  Grade,
  ItemResult,
  ItemStatus,
  NextGrade,
  NextTarget,
  PeResult,
  Profile,
  ProfileKey,
  RawInputs,
} from './types'

const HEIGHT_RANGE = { min: 100, max: 250 }
const WEIGHT_RANGE = { min: 20, max: 300 }

export interface ValidationResult {
  status: Exclude<ItemStatus, 'scored'>
  message: string
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

export function normalizeValue(value: number, decimals: number): number {
  return roundTo(value, decimals)
}

export function calculateBmi(heightCm: number, weightKg: number): number {
  const heightM = roundTo(heightCm, 1) / 100
  return round1(weightKg / (heightM * heightM))
}

export function getBmiCategory(gender: Gender, bmi: number): BmiCategory | null {
  const rounded = round1(bmi)
  return (
    BMI_CATEGORIES[gender].find((category) => {
      const aboveMin = category.min === null || rounded >= category.min
      const belowMax = category.max === null || rounded <= category.max
      return aboveMin && belowMax
    }) ?? null
  )
}

export function gradeForScore(score: number): Grade {
  const rounded = round1(score)
  if (rounded >= GRADE_THRESHOLDS.excellent) return 'excellent'
  if (rounded >= GRADE_THRESHOLDS.good) return 'good'
  if (rounded >= GRADE_THRESHOLDS.pass) return 'pass'
  return 'fail'
}

export function getNextGrade(total: number | null): NextGrade | null {
  if (total === null) return null
  const rounded = round1(total)

  if (rounded < GRADE_THRESHOLDS.pass) {
    return { grade: 'pass', gap: round1(GRADE_THRESHOLDS.pass - rounded) }
  }
  if (rounded < GRADE_THRESHOLDS.good) {
    return { grade: 'good', gap: round1(GRADE_THRESHOLDS.good - rounded) }
  }
  if (rounded < GRADE_THRESHOLDS.excellent) {
    return { grade: 'excellent', gap: round1(GRADE_THRESHOLDS.excellent - rounded) }
  }
  return null
}

export function getProfile(inputs: Profile): {
  profileKey: ProfileKey
  band: ReturnType<typeof getGradeBand>
} {
  return {
    profileKey: getProfileKey(inputs.gender, inputs.year),
    band: getGradeBand(inputs.year),
  }
}

function validateHeight(value: number | null): ValidationResult | null {
  if (value === null) return { status: 'empty', message: '请填写身高' }
  if (value < HEIGHT_RANGE.min || value > HEIGHT_RANGE.max) {
    return { status: 'invalid', message: `身高需在 ${HEIGHT_RANGE.min}–${HEIGHT_RANGE.max} 厘米之间` }
  }
  return null
}

function validateWeight(value: number | null): ValidationResult | null {
  if (value === null) return { status: 'empty', message: '请填写体重' }
  if (value < WEIGHT_RANGE.min || value > WEIGHT_RANGE.max) {
    return { status: 'invalid', message: `体重需在 ${WEIGHT_RANGE.min}–${WEIGHT_RANGE.max} 千克之间` }
  }
  return null
}

function validateMetric(key: ScoredItemKey, value: number | null): ValidationResult | null {
  const definition = ITEM_DEFINITIONS[key]
  if (value === null) return { status: 'empty', message: '' }

  if (value < definition.min || value > definition.max) {
    if (key === 'endurance') {
      return {
        status: 'invalid',
        message: `请输入 ${formatDuration(definition.min)}–${formatDuration(definition.max)} 之间的时间`,
      }
    }

    return {
      status: 'invalid',
      message: `请输入 ${formatNumber(definition.min, definition.decimals)}–${formatNumber(definition.max, definition.decimals)} ${definition.unit} 之间的成绩`,
    }
  }

  return null
}

export function lookupScore(
  key: ScoredItemKey,
  value: number,
  profileKey: ProfileKey,
): number {
  const standard = ITEM_STANDARDS[key]
  const rows = standard.rows[profileKey]
  const normalized = normalizeValue(value, ITEM_DEFINITIONS[key].decimals)

  for (const row of rows) {
    const reached = standard.direction === 'higher'
      ? normalized >= row.threshold
      : normalized <= row.threshold

    if (reached) return row.score
  }

  return 0
}

export function getBonusValue(
  key: 'strength' | 'endurance',
  raw: number,
  score: number,
  profileKey: ProfileKey,
): number {
  if (score !== MAX_STANDARD_SCORE) return 0

  const standard = ITEM_STANDARDS[key]
  const threshold100 = standard.rows[profileKey].find(row => row.score === 100)?.threshold
  if (threshold100 === undefined) return 0

  const achieved = key === 'strength'
    ? raw - threshold100
    : threshold100 - raw

  if (achieved <= 0) return 0

  const rules = BONUS_RULES[key][profileKey]
  let bonus = 0
  for (const rule of rules) {
    if (achieved >= rule.value) bonus = rule.bonus
    else break
  }

  return Math.min(10, bonus)
}

export function getBonusScore(
  key: ScoredItemKey,
  raw: number,
  score: number,
  profileKey: ProfileKey,
): number {
  if (key !== 'strength' && key !== 'endurance') return 0
  return getBonusValue(key, raw, score, profileKey)
}

function getBonusNextTarget(
  key: 'strength' | 'endurance',
  raw: number,
  score: number,
  currentBonus: number,
  profileKey: ProfileKey,
): NextTarget | null {
  if (score !== MAX_STANDARD_SCORE) return null

  const rules = BONUS_RULES[key][profileKey]
  const nextRule = rules.find(rule => rule.bonus > currentBonus)
  if (!nextRule) return null

  const threshold100 = ITEM_STANDARDS[key].rows[profileKey].find(row => row.score === 100)?.threshold
  if (threshold100 === undefined) return null

  const achieved = key === 'strength' ? raw - threshold100 : threshold100 - raw
  const delta = Math.max(1, Math.ceil(nextRule.value - achieved))
  const gain = nextRule.bonus - currentBonus

  if (key === 'strength') {
    return {
      kind: 'bonus',
      message: `再完成 ${delta} 次，附加分 +${gain} 分`,
      gain,
    }
  }

  return {
    kind: 'bonus',
    message: `再快 ${delta} 秒，附加分 +${gain} 分`,
    gain,
  }
}

function getScoreNextTarget(
  key: ScoredItemKey,
  raw: number,
  score: number,
  profileKey: ProfileKey,
): NextTarget | null {
  const standard = ITEM_STANDARDS[key]
  const definition = ITEM_DEFINITIONS[key]
  const normalized = normalizeValue(raw, definition.decimals)

  const candidates = standard.rows[profileKey].filter((row) => {
    if (row.score <= score) return false
    return standard.direction === 'higher'
      ? row.threshold > normalized
      : row.threshold < normalized
  })

  if (candidates.length === 0) return null

  const next = candidates.reduce((best, row) => {
    const bestDistance = Math.abs(best.threshold - normalized)
    const rowDistance = Math.abs(row.threshold - normalized)
    return rowDistance < bestDistance ? row : best
  })

  const delta = standard.direction === 'higher'
    ? next.threshold - normalized
    : normalized - next.threshold

  const scoreGain = next.score - score
  const gain = round1(scoreGain * WEIGHTS[key] / 100)

  let message: string
  if (key === 'endurance') {
    message = `再快 ${formatNumber(delta, 0)} 秒，单项 +${scoreGain} 分`
  } else if (key === 'sprint50') {
    message = `再快 ${formatNumber(delta, 1)} 秒，单项 +${scoreGain} 分`
  } else if (key === 'standingLongJump') {
    message = `再远 ${formatNumber(delta, 0)} 厘米，单项 +${scoreGain} 分`
  } else if (key === 'vitalCapacity') {
    message = `再提高 ${formatNumber(delta, 0)} 毫升，单项 +${scoreGain} 分`
  } else if (key === 'strength') {
    message = `再完成 ${formatNumber(delta, 0)} 次，单项 +${scoreGain} 分`
  } else {
    message = `再增加 ${formatNumber(delta, 1)} 厘米，单项 +${scoreGain} 分`
  }

  return { kind: 'score', message, gain }
}

function getBmiNextTarget(gender: Gender, bmi: number, score: number): NextTarget | null {
  if (score >= 100) return null

  const normal = BMI_CATEGORIES[gender].find(category => category.label === '正常')
  if (!normal || normal.min === null || normal.max === null) return null

  if (bmi >= 28) {
    return {
      kind: 'bmi',
      message: `BMI 降至 27.9 以下，单项 +20 分`,
      gain: 3,
    }
  }

  if (bmi > normal.max) {
    return {
      kind: 'bmi',
      message: `BMI 降至 ${formatNumber(normal.max, 1)} 以下，单项 +20 分`,
      gain: 3,
    }
  }

  if (bmi < normal.min) {
    const delta = round1(normal.min - bmi)
    return {
      kind: 'bmi',
      message: `BMI 升至 ${formatNumber(normal.min, 1)} 以上（还差 ${formatNumber(delta, 1)}），单项 +20 分`,
      gain: 3,
    }
  }

  return null
}

function getNextTarget(
  key: ScoredItemKey,
  raw: number,
  score: number,
  bonus: number,
  profileKey: ProfileKey,
): NextTarget | null {
  if (key === 'strength' || key === 'endurance') {
    const bonusTarget = getBonusNextTarget(key, raw, score, bonus, profileKey)
    if (bonusTarget) return bonusTarget
  }

  if (score >= 100) return null
  return getScoreNextTarget(key, raw, score, profileKey)
}

function makeBmiResult(
  inputs: RawInputs,
  gender: Gender,
): {
  item: ItemResult
  bmi: number | null
  category: BmiCategory | null
} {
  const definition = ITEM_DEFINITIONS.bmi
  const height = toFiniteNumber(inputs.heightCm)
  const weight = toFiniteNumber(inputs.weightKg)
  const heightError = validateHeight(height)
  const weightError = validateWeight(weight)

  const base = {
    key: 'bmi' as const,
    label: definition.label,
    unit: definition.unit,
    direction: definition.direction,
    weight: definition.weight,
    raw: null,
    score: null,
    weighted: null,
    bonus: 0,
    belowMinimum: false,
    potentialLoss: 0,
    next: null,
  }

  if (heightError?.status === 'empty' || weightError?.status === 'empty') {
    return {
      item: {
        ...base,
        status: 'empty',
        message: heightError?.message || weightError?.message || '请填写身高和体重',
      },
      bmi: null,
      category: null,
    }
  }

  if (heightError || weightError) {
    return {
      item: {
        ...base,
        status: 'invalid',
        message: heightError?.message || weightError?.message || '身高或体重格式不正确',
      },
      bmi: null,
      category: null,
    }
  }

  const bmi = calculateBmi(height!, weight!)
  const category = getBmiCategory(gender, bmi)
  const score = category?.score ?? 0
  const weighted = score * definition.weight / 100
  const next = getBmiNextTarget(gender, bmi, score)

  return {
    item: {
      ...base,
      raw: bmi,
      score,
      weighted,
      status: 'scored',
      message: category?.label ?? null,
      potentialLoss: round1((MAX_STANDARD_SCORE - score) * definition.weight / 100),
      next,
    },
    bmi,
    category,
  }
}

function makeMetricResult(
  key: ScoredItemKey,
  inputs: RawInputs,
  profileKey: ProfileKey,
  gender: Gender,
): ItemResult {
  const definition = ITEM_DEFINITIONS[key]
  const rawValue = key === 'strength'
    ? toFiniteNumber(inputs.strength)
    : key === 'endurance'
      ? toFiniteNumber(inputs.enduranceSeconds)
      : toFiniteNumber(inputs[key])

  const validation = validateMetric(key, rawValue)
  const label = getItemLabel(key, gender)
  const unit = getItemUnit(key)

  if (validation) {
    return {
      key,
      label,
      unit,
      direction: definition.direction,
      weight: definition.weight,
      raw: rawValue,
      score: null,
      weighted: null,
      bonus: 0,
      status: validation.status,
      message: validation.message || null,
      belowMinimum: false,
      potentialLoss: 0,
      next: null,
    }
  }

  const raw = normalizeValue(rawValue!, definition.decimals)
  const score = lookupScore(key, raw, profileKey)
  const bonus = getBonusScore(key, raw, score, profileKey)
  const weighted = score * definition.weight / 100
  const next = getNextTarget(key, raw, score, bonus, profileKey)
  const belowMinimum = score === 0
  const bonusPotential = (key === 'strength' || key === 'endurance') && score === 100
    ? 10 - bonus
    : 0

  return {
    key,
    label,
    unit,
    direction: definition.direction,
    weight: definition.weight,
    raw,
    score,
    weighted,
    bonus,
    status: 'scored',
    message: belowMinimum ? '低于最低评分档，按 0 分计' : null,
    belowMinimum,
    potentialLoss: round1((MAX_STANDARD_SCORE - score) * definition.weight / 100 + bonusPotential),
    next,
  }
}

export function calcResult(inputs: RawInputs, profile: Profile): PeResult {
  const { profileKey } = getProfile(profile)
  const bmiResult = makeBmiResult(inputs, profile.gender)

  const items: ItemResult[] = ITEM_ORDER.map((key) => {
    if (key === 'bmi') return bmiResult.item
    return makeMetricResult(key, inputs, profileKey, profile.gender)
  })

  const completedCount = items.filter(item => item.status === 'scored').length
  const isComplete = completedCount === items.length
  const standardExact = items.reduce((sum, item) => sum + (item.weighted ?? 0), 0)
  const standardScore = isComplete ? round1(standardExact) : null
  const bonusScore = items.reduce((sum, item) => sum + item.bonus, 0)
  const totalScore = standardScore === null ? null : round1(standardScore + bonusScore)
  const grade = totalScore === null ? null : gradeForScore(totalScore)
  const nextGrade = getNextGrade(totalScore)

  const suggestions = isComplete
    ? [...items]
        .filter(item => item.potentialLoss > 0)
        .sort((a, b) => b.potentialLoss - a.potentialLoss)
        .slice(0, 2)
    : []

  return {
    profile,
    profileKey,
    bmi: bmiResult.bmi,
    bmiCategory: bmiResult.category,
    items,
    completedCount,
    isComplete,
    standardScore,
    bonusScore,
    totalScore,
    grade,
    nextGrade,
    suggestions,
  }
}

export function createEmptyInputs(): RawInputs {
  return {
    heightCm: null,
    weightKg: null,
    vitalCapacity: null,
    sprint50: null,
    sitAndReach: null,
    standingLongJump: null,
    strength: null,
    enduranceSeconds: null,
  }
}

export function getMaxScores(): {
  standard: number
  bonus: number
  total: number
} {
  return {
    standard: MAX_STANDARD_SCORE,
    bonus: MAX_BONUS_SCORE,
    total: MAX_STANDARD_SCORE + MAX_BONUS_SCORE,
  }
}
