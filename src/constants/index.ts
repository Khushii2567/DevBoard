import type { Member, Priority, ProjectStatus, TaskStatus } from '@/types'

export const CURRENT_USER_ID = 'me'

export const STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  backlog: { label: 'Backlog', color: '#a3a3a3' },
  todo: { label: 'To Do', color: '#64748b' },
  'in-progress': { label: 'In Progress', color: '#f59e0b' },
  'in-review': { label: 'In Review', color: '#6366f1' },
  done: { label: 'Done', color: '#16a34a' },
}

export const PRIORITY_META: Record<Priority, { label: string; color: string; rank: number }> = {
  low: { label: 'Low', color: '#a3a3a3', rank: 0 },
  medium: { label: 'Medium', color: '#64748b', rank: 1 },
  high: { label: 'High', color: '#f59e0b', rank: 2 },
  urgent: { label: 'Urgent', color: '#ef4444', rank: 3 },
}

export const PROJECT_STATUS_META: Record<ProjectStatus, { label: string; color: string }> = {
  planning: { label: 'Planning', color: '#64748b' },
  active: { label: 'Active', color: '#6366f1' },
  'on-hold': { label: 'On hold', color: '#f59e0b' },
  completed: { label: 'Completed', color: '#16a34a' },
}

export const PROJECT_COLORS = ['#6366f1', '#0f766e', '#b45309', '#be185d', '#0369a1', '#4d7c0f', '#7c3aed', '#525252']

/** Mock teammates. The signed-in user ('me') takes name and colour from settings. */
export const TEAMMATES: Member[] = [
  { id: 'aarav', name: 'Aarav Mehta', role: 'Backend engineer', color: '#0f766e' },
  { id: 'sneha', name: 'Sneha Kulkarni', role: 'Product designer', color: '#be185d' },
  { id: 'rohan', name: 'Rohan Deshmukh', role: 'Frontend engineer', color: '#b45309' },
  { id: 'isha', name: 'Isha Nair', role: 'QA engineer', color: '#0369a1' },
]

export const MEMBER_IDS = [CURRENT_USER_ID, ...TEAMMATES.map((m) => m.id)]
