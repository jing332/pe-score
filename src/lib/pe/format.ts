const numberFormatters = new Map<string, Intl.NumberFormat>()

function getNumberFormatter(decimals: number): Intl.NumberFormat {
  const key = String(decimals)
  const cached = numberFormatters.get(key)
  if (cached) return cached

  const formatter = new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: false,
  })
  numberFormatters.set(key, formatter)
  return formatter
}

/** Round half away from zero, so -1.25 → -1.3 at one decimal. */
export function roundTo(value: number, decimals = 0): number {
  const factor = 10 ** decimals
  const sign = value < 0 ? -1 : 1
  return (sign * Math.round(Math.abs(value) * factor + Number.EPSILON)) / factor
}

export function round1(value: number): number {
  return roundTo(value, 1)
}

export function formatNumber(value: number, decimals = 0): string {
  return getNumberFormatter(decimals).format(value)
}

export function formatScore(value: number | null): string {
  return value === null ? '—' : formatNumber(value, 0)
}

export function formatOneDecimal(value: number | null): string {
  return value === null ? '—' : formatNumber(value, 1)
}

export function formatTotal(value: number | null): string {
  return value === null ? '—' : formatNumber(value, 1)
}

export function formatBmi(value: number | null): string {
  return value === null ? '—' : formatNumber(value, 1)
}

export function formatWeight(weight: number): string {
  return `${formatNumber(weight, 0)}%`
}

export function toSeconds(minutes: number, seconds: number): number {
  return minutes * 60 + seconds
}

export function splitDuration(totalSeconds: number): { minutes: number, seconds: number } {
  const safe = Math.max(0, Math.round(totalSeconds))
  return {
    minutes: Math.floor(safe / 60),
    seconds: safe % 60,
  }
}

/** 197 → "3:17" (input style) */
export function formatDuration(totalSeconds: number | null): string {
  if (totalSeconds === null) return '—'
  const { minutes, seconds } = splitDuration(totalSeconds)
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

/** 197 → "3′17″" (display style) */
export function formatTimeMark(totalSeconds: number | null): string {
  if (totalSeconds === null) return '—'
  const { minutes, seconds } = splitDuration(totalSeconds)
  return `${minutes}′${String(seconds).padStart(2, '0')}″`
}

export function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso

  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatSigned(value: number, decimals = 1): string {
  if (value === 0) return '0'
  const formatted = formatNumber(Math.abs(value), decimals)
  return value > 0 ? `+${formatted}` : `-${formatted}`
}
