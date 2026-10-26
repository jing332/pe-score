import type { Grade, GradeMeta } from './types'

export const GRADE_META: Record<Grade, GradeMeta> = {
  excellent: {
    label: '优秀',
    description: '90.0 分及以上',
    color: 'success',
    textClass: 'text-success',
    bgClass: 'bg-success/10',
    ringClass: 'stroke-success',
  },
  good: {
    label: '良好',
    description: '80.0–89.9 分',
    color: 'info',
    textClass: 'text-info',
    bgClass: 'bg-info/10',
    ringClass: 'stroke-info',
  },
  pass: {
    label: '及格',
    description: '60.0–79.9 分',
    color: 'warning',
    textClass: 'text-warning',
    bgClass: 'bg-warning/10',
    ringClass: 'stroke-warning',
  },
  fail: {
    label: '不及格',
    description: '59.9 分及以下',
    color: 'error',
    textClass: 'text-error',
    bgClass: 'bg-error/10',
    ringClass: 'stroke-error',
  },
}

export const GRADE_ORDER: readonly Grade[] = ['excellent', 'good', 'pass', 'fail']
