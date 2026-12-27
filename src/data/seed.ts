/** Demo data. Dates are relative to "today" so the dashboard never looks stale. */
import { subDays, subHours } from 'date-fns'
import type { Activity, Priority, Project, Task, TaskStatus } from '@/types'
import { offsetKey } from '@/utils/date'

const daysAgo = (days: number, hours = 0) => subHours(subDays(new Date(), days), hours).toISOString()

type ProjectSeed = [id: string, name: string, description: string, status: Project['status'], priority: Priority, start: number, deadline: number, color: string, members: string[]]

const projectSeeds: ProjectSeed[] = [
  ['p-api', 'Payments API', 'REST service for checkout, refunds and webhook delivery with idempotent retries.', 'active', 'urgent', -75, 18, '#6366f1', ['me', 'aarav', 'isha']],
  ['p-mobile', 'Mobile Onboarding', 'Redesign the first-run experience to reduce drop-off before account setup.', 'active', 'high', -48, 32, '#0f766e', ['me', 'sneha', 'rohan']],
  ['p-docs', 'Developer Docs Portal', 'Searchable documentation site with versioned guides and runnable code samples.', 'active', 'medium', -110, 45, '#b45309', ['me', 'rohan', 'sneha']],
  ['p-obs', 'Observability Upgrade', 'Structured logging, tracing and actionable alerts across production services.', 'planning', 'medium', -12, 70, '#0369a1', ['me', 'aarav']],
  ['p-design', 'Design System', 'Accessible component library and tokens shared by every product surface.', 'on-hold', 'low', -130, 95, '#be185d', ['me', 'sneha', 'rohan', 'isha']],
]

type TaskSeed = [title: string, projectId: string, status: TaskStatus, priority: Priority, assignee: string, due: number | null, tags: string, created: number, done: number | null]

const taskSeeds: TaskSeed[] = [
  ['Add idempotency keys to charge endpoint', 'p-api', 'in-progress', 'urgent', 'me', 0, 'backend,reliability', 9, null],
  ['Retry failed webhooks with exponential backoff', 'p-api', 'todo', 'high', 'aarav', 4, 'backend,webhooks', 8, null],
  ['Write contract tests for refund flow', 'p-api', 'in-review', 'high', 'isha', 1, 'testing', 12, null],
  ['Document error codes for API consumers', 'p-api', 'todo', 'medium', 'me', 7, 'docs', 5, null],
  ['Rate limit public endpoints', 'p-api', 'backlog', 'medium', 'aarav', 15, 'security', 20, null],
  ['Fix duplicate receipts on network retry', 'p-api', 'done', 'urgent', 'me', -2, 'bug', 11, 1],
  ['Set up staging database snapshots', 'p-api', 'done', 'medium', 'aarav', -9, 'devops', 30, 8],
  ['Validate currency codes at the boundary', 'p-api', 'done', 'low', 'me', -20, 'backend', 34, 21],
  ['Define checkout response schema', 'p-api', 'done', 'high', 'me', -40, 'backend', 62, 41],
  ['Prototype the three-step signup flow', 'p-mobile', 'done', 'high', 'sneha', -6, 'design,ux', 22, 5],
  ['Build permission priming screen', 'p-mobile', 'in-progress', 'medium', 'rohan', 3, 'frontend', 10, null],
  ['Track drop-off at each onboarding step', 'p-mobile', 'todo', 'high', 'me', -1, 'analytics', 13, null],
  ['Handle offline state during account creation', 'p-mobile', 'todo', 'medium', 'me', 9, 'frontend,bug', 6, null],
  ['Usability test with five new users', 'p-mobile', 'backlog', 'medium', 'sneha', 20, 'research', 14, null],
  ['Add biometric sign-in option', 'p-mobile', 'backlog', 'low', 'rohan', null, 'frontend', 25, null],
  ['Audit current onboarding funnel', 'p-mobile', 'done', 'medium', 'me', -28, 'analytics', 45, 29],
  ['Polish empty states copy', 'p-mobile', 'done', 'low', 'me', -3, 'ux', 8, 3],
  ['Add full-text search to guides', 'p-docs', 'in-progress', 'high', 'me', 5, 'frontend,search', 16, null],
  ['Version switcher for API reference', 'p-docs', 'in-review', 'medium', 'rohan', 2, 'frontend', 15, null],
  ['Fix broken anchors in quickstart', 'p-docs', 'todo', 'low', 'me', -4, 'bug,docs', 10, null],
  ['Dark mode for code blocks', 'p-docs', 'done', 'low', 'rohan', -1, 'design', 7, 0],
  ['Migrate guides to MDX', 'p-docs', 'done', 'high', 'me', -12, 'docs', 40, 12],
  ['Write authentication tutorial', 'p-docs', 'done', 'medium', 'me', -35, 'docs', 55, 36],
  ['Set up static site build pipeline', 'p-docs', 'done', 'medium', 'aarav', -60, 'devops', 85, 62],
  ['Publish contribution guide', 'p-docs', 'done', 'low', 'me', -95, 'docs', 108, 96],
  ['Choose a tracing backend', 'p-obs', 'in-progress', 'medium', 'aarav', 6, 'devops,research', 9, null],
  ['Add request IDs to all log lines', 'p-obs', 'todo', 'high', 'me', 11, 'backend', 7, null],
  ['Define service level objectives', 'p-obs', 'backlog', 'medium', 'me', 25, 'planning', 4, null],
  ['Alert on webhook queue depth', 'p-obs', 'backlog', 'high', 'aarav', null, 'alerts', 3, null],
  ['Token naming convention', 'p-design', 'done', 'medium', 'sneha', -100, 'design', 125, 104],
  ['Accessible button and input primitives', 'p-design', 'done', 'high', 'me', -70, 'a11y,frontend', 100, 73],
  ['Keyboard support for dropdown menu', 'p-design', 'todo', 'medium', 'rohan', 30, 'a11y', 18, null],
  ['Visual regression checks', 'p-design', 'backlog', 'low', 'isha', 50, 'testing', 19, null],
  ['Review pull request for colour tokens', 'p-design', 'done', 'low', 'me', -2, 'review', 4, 2],
]

export function createSeedData(): { projects: Project[]; tasks: Task[]; activities: Activity[] } {
  const projects: Project[] = projectSeeds.map(([id, name, description, status, priority, start, deadline, color, memberIds]) => ({
    id, name, description, status, priority, color, memberIds,
    startDate: offsetKey(start),
    deadline: offsetKey(deadline),
    createdAt: daysAgo(-start),
    updatedAt: daysAgo(1),
  }))

  const tasks: Task[] = taskSeeds.map(([title, projectId, status, priority, assignee, due, tags, created, done], index) => ({
    id: `t-${index + 1}`,
    title, projectId, status, priority, assignee,
    description: `${title}. Acceptance: reviewed by one teammate and verified on staging.`,
    dueDate: due === null ? '' : offsetKey(due),
    scheduledDate: status === 'in-progress' ? offsetKey(0) : status === 'todo' && due !== null && due > 2 ? offsetKey(due - 2) : '',
    tags: tags.split(','),
    createdAt: daysAgo(created, 2),
    updatedAt: daysAgo(done ?? Math.min(created, 2)),
    completedAt: done === null ? null : daysAgo(done),
  }))

  const activity = (n: number, kind: Activity['kind'], actorId: string, message: string, projectId: string, hours: number): Activity => ({
    id: `a-${n}`, kind, actorId, message, projectId, createdAt: subHours(new Date(), hours).toISOString(),
  })

  const activities = [
    activity(1, 'completed', 'rohan', 'completed “Dark mode for code blocks”', 'p-docs', 2),
    activity(2, 'moved', 'isha', 'moved “Write contract tests for refund flow” to In Review', 'p-api', 5),
    activity(3, 'completed', 'me', 'completed “Fix duplicate receipts on network retry”', 'p-api', 24),
    activity(4, 'updated', 'sneha', 'updated “Usability test with five new users”', 'p-mobile', 30),
    activity(5, 'completed', 'me', 'completed “Review pull request for colour tokens”', 'p-design', 48),
    activity(6, 'created', 'aarav', 'created “Alert on webhook queue depth”', 'p-obs', 72),
  ]

  return { projects, tasks, activities }
}
