import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { calcResult, createEmptyInputs } from '../lib/pe/scoring'
import type { DraftState, GradeYear, Profile, RawInputs } from '../lib/pe/types'

const DRAFT_KEY = 'pe-score:draft:v1'

function toNumberOrNull(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function sanitizeProfile(value: unknown): Profile {
  const raw = (value ?? {}) as Partial<Profile>
  const gender = raw.gender === 'female' ? 'female' : 'male'
  const year = [1, 2, 3, 4].includes(Number(raw.year)) ? Number(raw.year) as GradeYear : 1
  return { gender, year }
}

function sanitizeInputs(value: unknown): RawInputs {
  const raw = (value ?? {}) as Partial<RawInputs>
  return {
    heightCm: toNumberOrNull(raw.heightCm),
    weightKg: toNumberOrNull(raw.weightKg),
    vitalCapacity: toNumberOrNull(raw.vitalCapacity),
    sprint50: toNumberOrNull(raw.sprint50),
    sitAndReach: toNumberOrNull(raw.sitAndReach),
    standingLongJump: toNumberOrNull(raw.standingLongJump),
    strength: toNumberOrNull(raw.strength),
    enduranceSeconds: toNumberOrNull(raw.enduranceSeconds),
  }
}

function sanitizeDraft(value: unknown): DraftState {
  const raw = (value ?? {}) as Partial<DraftState>
  return {
    profile: sanitizeProfile(raw.profile),
    inputs: sanitizeInputs(raw.inputs),
  }
}

export function createDefaultDraft(): DraftState {
  return {
    profile: { gender: 'male', year: 1 },
    inputs: createEmptyInputs(),
  }
}

const EXAMPLE_INPUTS: RawInputs = {
  heightCm: 175,
  weightKg: 68,
  vitalCapacity: 4200,
  sprint50: 7.4,
  sitAndReach: 15,
  standingLongJump: 245,
  strength: 12,
  enduranceSeconds: 245,
}

export function usePeCalculator() {
  const state = useLocalStorage<DraftState>(DRAFT_KEY, createDefaultDraft(), {
    mergeDefaults: (stored, defaults) => {
      const sanitized = sanitizeDraft(stored)
      return {
        profile: sanitized.profile ?? defaults.profile,
        inputs: sanitized.inputs ?? defaults.inputs,
      }
    },
  })

  const result = computed(() => calcResult(state.value.inputs, state.value.profile))
  const draft = computed(() => state.value)
  const profile = computed(() => state.value.profile)
  const inputs = computed(() => state.value.inputs)

  function reset() {
    state.value = createDefaultDraft()
  }

  function fillExample() {
    state.value = {
      profile: { gender: 'male', year: 2 },
      inputs: { ...EXAMPLE_INPUTS },
    }
  }

  function load(record: Pick<DraftState, 'profile' | 'inputs'>) {
    state.value = {
      profile: { ...record.profile },
      inputs: { ...record.inputs },
    }
  }

  function clear() {
    state.value = createDefaultDraft()
  }

  return {
    state,
    draft,
    profile,
    inputs,
    result,
    reset,
    clear,
    fillExample,
    load,
    draftKey: DRAFT_KEY,
  }
}
