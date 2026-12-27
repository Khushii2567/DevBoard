import { addDays, differenceInCalendarDays, format, formatDistanceToNowStrict, isValid, parseISO } from 'date-fns'

/** Returns null for empty or malformed input, so bad stored data never crashes the UI. */
export function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null
  const date = parseISO(value)
  return isValid(date) ? date : null
}

export const toDateKey = (date: Date) => format(date, 'yyyy-MM-dd')
export const todayKey = () => toDateKey(new Date())
export const offsetKey = (days: number) => toDateKey(addDays(new Date(), days))

export function formatDay(value: string, pattern = 'd MMM') {
  const date = parseDate(value)
  return date ? format(date, pattern) : 'No date'
}

export function relativeDay(value: string) {
  const date = parseDate(value)
  if (!date) return 'No date'
  const diff = differenceInCalendarDays(date, new Date())
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  return format(date, 'd MMM')
}

export function timeAgo(value: string) {
  const date = parseDate(value)
  return date ? formatDistanceToNowStrict(date, { addSuffix: true }) : ''
}
