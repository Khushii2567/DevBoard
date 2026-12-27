/** Pure functions: every statistic in the app is derived from the task list through these. */
import { eachDayOfInterval, eachMonthOfInterval, endOfDay, format, isSameDay, isSameMonth, startOfDay, subDays, subMonths } from 'date-fns'
import { PRIORITY_META, STATUS_META } from '@/constants'
import { PRIORITIES, TASK_STATUSES, type Task } from '@/types'
import { parseDate, todayKey, toDateKey } from './date'

export const isDone = (task: Task) => task.status === 'done'
// yyyy-MM-dd strings sort chronologically, so plain string comparison is safe.
export const isOverdue = (task: Task) => !isDone(task) && task.dueDate !== '' && task.dueDate < todayKey()
export const isDueToday = (task: Task) => !isDone(task) && task.dueDate === todayKey()

export function progressOf(tasks: Task[]) {
  const total = tasks.length
  const completed = tasks.filter(isDone).length
  return { total, completed, percent: total ? Math.round((completed / total) * 100) : 0 }
}

export const byStatus = (tasks: Task[]) =>
  TASK_STATUSES.map((status) => ({
    key: status,
    name: STATUS_META[status].label,
    color: STATUS_META[status].color,
    value: tasks.filter((t) => t.status === status).length,
  }))

export const byPriority = (tasks: Task[]) =>
  PRIORITIES.map((priority) => ({
    key: priority,
    name: PRIORITY_META[priority].label,
    color: PRIORITY_META[priority].color,
    value: tasks.filter((t) => t.priority === priority).length,
  }))

const happenedOn = (value: string | null, day: Date) => {
  const date = parseDate(value)
  return date !== null && isSameDay(date, day)
}

export function dailyActivity(tasks: Task[], days: number) {
  const now = new Date()
  return eachDayOfInterval({ start: subDays(now, days - 1), end: now }).map((day) => ({
    label: format(day, days <= 7 ? 'EEE' : 'd MMM'),
    completed: tasks.filter((t) => happenedOn(t.completedAt, day)).length,
    created: tasks.filter((t) => happenedOn(t.createdAt, day)).length,
  }))
}

export function monthlyCompleted(tasks: Task[], months = 6) {
  const now = new Date()
  return eachMonthOfInterval({ start: subMonths(now, months - 1), end: now }).map((month) => ({
    label: format(month, 'MMM'),
    completed: tasks.filter((t) => {
      const date = parseDate(t.completedAt)
      return date !== null && isSameMonth(date, month)
    }).length,
  }))
}

/** Running totals of created vs completed tasks across the window. */
export function completionTrend(tasks: Task[], days: number) {
  const now = new Date()
  const start = startOfDay(subDays(now, days - 1))
  const countUntil = (values: (string | null)[], limit: Date) =>
    values.filter((v) => {
      const date = parseDate(v)
      return date !== null && date >= start && date <= limit
    }).length

  return eachDayOfInterval({ start, end: now }).map((day) => ({
    label: format(day, 'd MMM'),
    created: countUntil(tasks.map((t) => t.createdAt), endOfDay(day)),
    completed: countUntil(tasks.map((t) => t.completedAt), endOfDay(day)),
  }))
}

/** Tasks created or completed within the last `days` days. `null` means all time. */
export function tasksInRange(tasks: Task[], days: number | null) {
  if (days === null) return tasks
  const startKey = toDateKey(subDays(new Date(), days - 1))
  const inRange = (value: string | null) => {
    const date = parseDate(value)
    return date !== null && toDateKey(date) >= startKey
  }
  return tasks.filter((t) => inRange(t.createdAt) || inRange(t.completedAt))
}

export function sortTasks(tasks: Task[], key: 'dueDate' | 'priority' | 'title' | 'created' | 'status', direction: 'asc' | 'desc') {
  const compare: Record<typeof key, (a: Task, b: Task) => number> = {
    // Tasks without a due date go after dated ones.
    dueDate: (a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'),
    priority: (a, b) => PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank,
    title: (a, b) => a.title.localeCompare(b.title),
    created: (a, b) => a.createdAt.localeCompare(b.createdAt),
    status: (a, b) => TASK_STATUSES.indexOf(a.status) - TASK_STATUSES.indexOf(b.status),
  }
  const sign = direction === 'asc' ? 1 : -1
  return [...tasks].sort((a, b) => sign * compare[key](a, b))
}

export function matchesQuery(query: string, ...fields: string[]) {
  const needle = query.trim().toLowerCase()
  return !needle || fields.some((field) => field.toLowerCase().includes(needle))
}
