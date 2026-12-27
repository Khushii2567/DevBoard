import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import { STATUS_META } from '@/constants'
import { useUIStore } from '@/store/useUIStore'
import type { Task, TaskStatus } from '@/types'
import { SortableTaskCard } from './SortableTaskCard'

export function KanbanColumn({ status, tasks, projectId }: { status: TaskStatus; tasks: Task[]; projectId?: string }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const openTaskForm = useUIStore((s) => s.openTaskForm)
  const { label, color } = STATUS_META[status]

  return (
    <section aria-label={`${label} column`} data-column={status} className="flex w-[78vw] max-w-72 shrink-0 snap-start flex-col rounded-lg bg-subtle/70 xl:w-auto xl:max-w-none xl:flex-1">
      <header className="flex items-center gap-2 px-2.5 py-2">
        <span className="size-2 rounded-full" style={{ background: color }} aria-hidden />
        <h2 className="text-[13px] font-semibold">{label}</h2>
        <span className="text-xs text-muted tabular-nums">{tasks.length}</span>
        <button type="button" className="btn btn-ghost btn-icon ml-auto" aria-label={`Add task to ${label}`} onClick={() => openTaskForm({ defaults: { status, projectId } })}>
          <Plus size={14} />
        </button>
      </header>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul ref={setNodeRef} className={`flex min-h-32 flex-1 flex-col gap-2 rounded-b-lg p-2 pt-0 ${isOver ? 'bg-accent-soft' : ''}`}>
          {tasks.map((task) => <SortableTaskCard key={task.id} task={task} />)}
          {!tasks.length && <li className="rounded-md border border-dashed border-line-strong px-2 py-6 text-center text-xs text-muted">Drop tasks here</li>}
        </ul>
      </SortableContext>
    </section>
  )
}
