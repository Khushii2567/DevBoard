import { Calendar, Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar, PriorityBadge, Tag } from '@/components/common/Badges'
import { useProjectMap, useTaskActions } from '@/hooks'
import { useUIStore } from '@/store/useUIStore'
import type { Task } from '@/types'
import { relativeDay } from '@/utils/date'
import { isOverdue } from '@/utils/tasks'

/** Compact card used on the Kanban board. `handle` is the drag grip. */
export function TaskCard({ task, handle }: { task: Task; handle?: ReactNode }) {
  const project = useProjectMap().get(task.projectId)
  const openTaskForm = useUIStore((s) => s.openTaskForm)
  const { confirmDelete } = useTaskActions()

  return (
    <article className="group rounded-md border border-line bg-surface p-2.5 hover:border-line-strong">
      <div className="flex items-start gap-1.5">
        <span className="mt-1.5 size-2 shrink-0 rounded-sm" style={{ background: project?.color }} title={project?.name} aria-hidden />
        <h3 className="min-w-0 flex-1 text-[13px] font-medium leading-snug">
          <button type="button" className="break-words text-left hover:underline" onClick={() => openTaskForm({ taskId: task.id })}>
            {task.title}
          </button>
        </h3>
        {handle}
      </div>
      <p className="mt-1 truncate pl-3.5 text-[11px] text-muted">{project?.name}</p>
      {task.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">{task.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
      )}
      <div className="mt-2.5 flex items-center gap-2.5">
        <PriorityBadge priority={task.priority} />
        {task.dueDate && (
          <span className={`inline-flex items-center gap-1 text-xs ${isOverdue(task) ? 'font-medium text-danger-fg' : 'text-muted'}`}>
            <Calendar size={12} aria-hidden />
            {relativeDay(task.dueDate)}
          </span>
        )}
        <button
          type="button"
          className="ml-auto rounded p-1 text-muted hover:text-danger-fg lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
          aria-label={`Delete ${task.title}`}
          onClick={() => confirmDelete(task)}
        >
          <Trash2 size={13} />
        </button>
        <Avatar memberId={task.assignee} size={20} />
      </div>
    </article>
  )
}
