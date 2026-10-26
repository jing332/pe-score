export type Gender = 'male' | 'female'

export type GradeYear = 1 | 2 | 3 | 4

export type GradeBand = 'lower' | 'upper'

export type ProfileKey = 'male-lower' | 'male-upper' | 'female-lower' | 'female-upper'

export type ItemKey =
  | 'bmi'
  | 'vitalCapacity'
  | 'sprint50'
  | 'sitAndReach'
  | 'standingLongJump'
  | 'strength'
  | 'endurance'

export type InputKey =
  | 'heightCm'
  | 'weightKg'
  | 'vitalCapacity'
  | 'sprint50'
  | 'sitAndReach'
  | 'standingLongJump'
  | 'strength'
  | 'enduranceSeconds'

export type Direction = 'higher' | 'lower'

export type Grade = 'excellent' | 'good' | 'pass' | 'fail'

export interface Profile {
  gender: Gender
  year: GradeYear
}

export interface RawInputs {
  heightCm: number | null
  weightKg: number | null
  vitalCapacity: number | null
  sprint50: number | null
  sitAndReach: number | null
  standingLongJump: number | null
  strength: number | null
  enduranceSeconds: number | null
}

export type ItemStatus = 'empty' | 'invalid' | 'scored'

export interface ScoreRow {
  score: number
  threshold: number
}

export interface BmiCategory {
  label: string
  score: number
  min: number | null
  max: number | null
}

export interface ItemDefinition {
  key: ItemKey
  label: string
  shortLabel: string
  unit: string
  weight: number
  direction: Direction | 'category'
  decimals: number
  min: number
  max: number
  step: number
  placeholder: string
  description: string
  icon: string
}

export interface ItemStandard {
  key: ItemKey
  direction: Direction
  weight: number
  rows: Record<ProfileKey, readonly ScoreRow[]>
}

export interface BonusRule {
  bonus: number
  /** Extra reps for strength, or seconds saved for endurance. */
  value: number
}

export interface NextTarget {
  kind: 'score' | 'bonus' | 'bmi'
  message: string
  gain: number
}

export interface ItemResult {
  key: ItemKey
  label: string
  unit: string
  direction: Direction | 'category'
  weight: number
  raw: number | null
  score: number | null
  weighted: number | null
  bonus: number
  status: ItemStatus
  message: string | null
  belowMinimum: boolean
  potentialLoss: number
  next: NextTarget | null
}

export interface NextGrade {
  grade: Grade
  gap: number
}

export interface PeResult {
  profile: Profile
  profileKey: ProfileKey
  bmi: number | null
  bmiCategory: BmiCategory | null
  items: ItemResult[]
  completedCount: number
  isComplete: boolean
  standardScore: number | null
  bonusScore: number
  totalScore: number | null
  grade: Grade | null
  nextGrade: NextGrade | null
  suggestions: ItemResult[]
}

export interface HistoryRecord {
  id: string
  createdAt: string
  profile: Profile
  inputs: RawInputs
  standardScore: number
  bonusScore: number
  totalScore: number
  grade: Grade
}

export interface DraftState {
  profile: Profile
  inputs: RawInputs
}

export interface GradeMeta {
  label: string
  description: string
  color: 'success' | 'info' | 'warning' | 'error' | 'neutral'
  textClass: string
  bgClass: string
  ringClass: string
}
