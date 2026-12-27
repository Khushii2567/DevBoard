import { CircleCheck, FilePlus2, Inbox, MoveRight, Pencil, Trash2, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useMembers } from '@/hooks'
import type { Activity, ActivityKind } from '@/types'
import { timeAgo } from '@/utils/date'

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold">{title}</h1>
        {description && <p className="mt-0.5 text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

interface PanelProps {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

export function Panel({ title, action, children, className = '' }: PanelProps) {
  return (
    <section className={`panel flex min-w-0 flex-col ${className}`}>
      <div className="flex min-h-11 items-center justify-between gap-2 border-b border-line px-4 py-1.5">
        <h2 className="text-[13px] font-semibold">{title}</h2>
        {action}
      </div>
      <div className="min-h-0 flex-1 p-4">{children}</div>
    </section>
  )
}

/** A row of figures sharing one border, instead of separate floating cards. */
export function StatGroup({ children }: { children: ReactNode }) {
  return <dl className="panel grid grid-cols-2 gap-px overflow-hidden bg-line lg:grid-cols-4">{children}</dl>
}

export function StatCard({ label, value, hint, to, tone }: { label: string; value: ReactNode; hint?: string; to?: string; tone?: 'danger' }) {
  const body = (
    <>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`mt-1 text-2xl font-semibold tabular-nums ${tone === 'danger' && value !== 0 ? 'text-danger-fg' : ''}`}>{value}</dd>
      {hint && <dd className="mt-0.5 text-xs text-muted">{hint}</dd>}
    </>
  )
  return to ? (
    <div className="relative bg-surface p-4 hover:bg-subtle">
      {body}
      <dd><Link to={to} className="absolute inset-0" aria-label={`View ${label.toLowerCase()}`} /></dd>
    </div>
  ) : (
    <div className="bg-surface p-4">{body}</div>
  )
}

export function ProgressBar({ value, color = 'var(--accent)', label = 'Progress' }: { value: number; color?: string; label?: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
      <div className="h-full rounded-full transition-[width]" style={{ width: `${value}%`, background: color }} />
    </div>
  )
}

export function EmptyState({ title, description, action, icon: Icon = Inbox }: { title: string; description: string; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <Icon size={22} className="text-muted" aria-hidden />
      <p className="mt-3 font-medium">{title}</p>
      <p className="mt-1 max-w-sm text-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

const activityIcons: Record<ActivityKind, LucideIcon> = {
  created: FilePlus2, updated: Pencil, completed: CircleCheck, moved: MoveRight, deleted: Trash2,
}

export function ActivityTimeline({ activities }: { activities: Activity[] }) {
  const members = useMembers()
  if (!activities.length) return <EmptyState title="No activity yet" description="Changes to tasks and projects show up here." />

  return (
    <ol className="space-y-3.5">
      {activities.map((a) => {
        const Icon = activityIcons[a.kind]
        return (
          <li key={a.id} className="flex gap-2.5">
            <Icon size={14} className={`mt-0.5 shrink-0 ${a.kind === 'completed' ? 'text-success' : 'text-muted'}`} aria-hidden />
            <p className="min-w-0 break-words text-[13px]">
              <span className="font-medium">{members.find((m) => m.id === a.actorId)?.name ?? 'Someone'}</span>{' '}
              <span className="text-muted">{a.message}</span>
              <time className="block text-xs text-muted" dateTime={a.createdAt}>{timeAgo(a.createdAt)}</time>
            </p>
          </li>
        )
      })}
    </ol>
  )
}
