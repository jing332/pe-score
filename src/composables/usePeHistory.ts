import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import type { Grade, HistoryRecord, PeResult, Profile, RawInputs } from '../lib/pe/types'

const HISTORY_KEY = 'pe-score:history:v1'
const MAX_RECORDS = 30
const GRADES: readonly Grade[] = ['excellent', 'good', 'pass', 'fail']

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function sanitizeProfile(value: unknown): Profile | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as Partial<Profile>
  const gender = candidate.gender === 'female' ? 'female' : candidate.gender === 'male' ? 'male' : null
  const year = Number(candidate.year)
  if (!gender || year < 1 || year > 4 || !Number.isInteger(year)) return null
  return { gender, year: year as Profile['year'] }
}

function sanitizeInputs(value: unknown): RawInputs | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as Partial<Record<keyof RawInputs, unknown>>
  const numberOrNull = (field: unknown): number | null => isFiniteNumber(field) ? field : null

  return {
    heightCm: numberOrNull(candidate.heightCm),
    weightKg: numberOrNull(candidate.weightKg),
    vitalCapacity: numberOrNull(candidate.vitalCapacity),
    sprint50: numberOrNull(candidate.sprint50),
    sitAndReach: numberOrNull(candidate.sitAndReach),
    standingLongJump: numberOrNull(candidate.standingLongJump),
    strength: numberOrNull(candidate.strength),
    enduranceSeconds: numberOrNull(candidate.enduranceSeconds),
  }
}

function sanitizeRecords(value: unknown): HistoryRecord[] {
  if (!Array.isArray(value)) return []

  return value
    .map((record): HistoryRecord | null => {
      if (!record || typeof record !== 'object') return null
      const candidate = record as Partial<HistoryRecord>
      const profile = sanitizeProfile(candidate.profile)
      const inputs = sanitizeInputs(candidate.inputs)
      const grade = candidate.grade && GRADES.includes(candidate.grade) ? candidate.grade : null

      if (
        typeof candidate.id !== 'string'
        || typeof candidate.createdAt !== 'string'
        || !profile
        || !inputs
        || !grade
        || !isFiniteNumber(candidate.standardScore)
        || !isFiniteNumber(candidate.bonusScore)
        || !isFiniteNumber(candidate.totalScore)
      ) {
        return null
      }

      return {
        id: candidate.id,
        createdAt: candidate.createdAt,
        profile,
        inputs,
        standardScore: candidate.standardScore,
        bonusScore: candidate.bonusScore,
        totalScore: candidate.totalScore,
        grade,
      }
    })
    .filter((record): record is HistoryRecord => record !== null)
    .slice(0, MAX_RECORDS)
}

export function usePeHistory() {
  const records = useLocalStorage<HistoryRecord[]>(HISTORY_KEY, [], {
    mergeDefaults: stored => sanitizeRecords(stored),
  })

  const hasRecords = computed(() => records.value.length > 0)

  function save(result: PeResult, inputs: RawInputs): HistoryRecord | null {
    if (!result.isComplete || result.totalScore === null || result.grade === null) return null

    const record: HistoryRecord = {
      id: createId(),
      createdAt: new Date().toISOString(),
      profile: { ...result.profile },
      inputs: { ...inputs },
      standardScore: result.standardScore ?? 0,
      bonusScore: result.bonusScore,
      totalScore: result.totalScore,
      grade: result.grade,
    }

    records.value = [record, ...records.value].slice(0, MAX_RECORDS)
    return record
  }

  function remove(id: string) {
    records.value = records.value.filter(record => record.id !== id)
  }

  function clear() {
    records.value = []
  }

  return {
    records,
    hasRecords,
    save,
    remove,
    clear,
    historyKey: HISTORY_KEY,
  }
}
