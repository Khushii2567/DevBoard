import { SignalHigh, SignalLow, SignalMedium, TriangleAlert, UserRound } from 'lucide-react'
import { PRIORITY_META, PROJECT_STATUS_META, STATUS_META } from '@/constants'
import { useMembers } from '@/hooks'
import type { Priority, ProjectStatus, TaskStatus } from '@/types'

const priorityIcons = { low: SignalLow, medium: SignalMedium, high: SignalHigh, urgent: TriangleAlert }

export function PriorityBadge({ priority, iconOnly = false }: { priority: Priority; iconOnly?: boolean }) {
  const Icon = priorityIcons[priority]
  const { label, color } = PRIORITY_META[priority]
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted" title={`${label} priority`}>
      <Icon size={14} style={{ color }} aria-hidden />
      <span className={iconOnly ? 'sr-only' : ''}>{label}</span>
    </span>
  )
}

export function StatusBadge({ status }: { status: TaskStatus | ProjectStatus }) {
  const meta = status in STATUS_META ? STATUS_META[status as TaskStatus] : PROJECT_STATUS_META[status as ProjectStatus]
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded border border-line px-1.5 py-0.5 text-xs">
      <span className="size-1.5 rounded-full" style={{ background: meta.color }} aria-hidden />
      {meta.label}
    </span>
  )
}

export function Avatar({ memberId, size = 22 }: { memberId: string; size?: number }) {
  const member = useMembers().find((m) => m.id === memberId)
  const initials = member?.name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  return (
    <span
      role="img"
      aria-label={member?.name ?? 'Unassigned'}
      title={member?.name ?? 'Unassigned'}
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.4, background: member?.color ?? '#a3a3a3' }}
    >
      {initials ?? <UserRound size={size * 0.6} />}
    </span>
  )
}

export function Tag({ children }: { children: string }) {
  return <span className="rounded bg-subtle px-1.5 py-0.5 text-[11px] text-muted">{children}</span>
}
