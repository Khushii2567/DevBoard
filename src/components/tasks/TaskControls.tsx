/** Inline status, priority and completion controls shared by the table and list views. */
import { Circle, CircleCheck, Pencil, Trash2 } from 'lucide-react'
import { FilterDropdown } from '@/components/common/Controls'
import { PRIORITY_META, STATUS_META } from '@/constants'
import { useTaskActions } from '@/hooks'
import { useDataStore } from '@/store/useDataStore'
import { useUIStore } from '@/store/useUIStore'
import { PRIORITIES, TASK_STATUSES, type Task } from '@/types'
import { isDone } from '@/utils/tasks'

export const statusOptions = TASK_STATUSES.map((value) => ({ value, label: STATUS_META[value].label }))
export const priorityOptions = PRIORITIES.map((value) => ({ value, label: PRIORITY_META[value].label }))

export function CompleteToggle({ task }: { task: Task }) {
  const updateTask = useDataStore((s) => s.updateTask)
  const done = isDone(task)
  return (
    <button
      type="button"
      className={`shrink-0 rounded-full ${done ? 'text-success' : 'text-muted hover:text-success'}`}
      aria-pressed={done}
      aria-label={done ? `Reopen ${task.title}` : `Complete ${task.title}`}
      onClick={() => updateTask(task.id, { status: done ? 'todo' : 'done' })}
    >
      {done ? <CircleCheck size={16} /> : <Circle size={16} />}
    </button>
  )
}

export function StatusSelect({ task }: { task: Task }) {
  const updateTask = useDataStore((s) => s.updateTask)
  return <FilterDropdown label={`Status of ${task.title}`} value={task.status} options={statusOptions} onChange={(status) => updateTask(task.id, { status })} />
}

export function PrioritySelect({ task }: { task: Task }) {
  const updateTask = useDataStore((s) => s.updateTask)
  return <FilterDropdown label={`Priority of ${task.title}`} value={task.priority} options={priorityOptions} onChange={(priority) => updateTask(task.id, { priority })} />
}

export function RowActions({ task }: { task: Task }) {
  const openTaskForm = useUIStore((s) => s.openTaskForm)
  const { confirmDelete } = useTaskActions()
  return (
    <div className="flex justify-end gap-0.5">
      <button type="button" className="btn btn-ghost btn-icon" aria-label={`Edit ${task.title}`} onClick={() => openTaskForm({ taskId: task.id })}><Pencil size={14} /></button>
      <button type="button" className="btn btn-ghost btn-icon" aria-label={`Delete ${task.title}`} onClick={() => confirmDelete(task)}><Trash2 size={14} /></button>
    </div>
  )
}
