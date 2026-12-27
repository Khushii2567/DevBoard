import { Pencil, Trash2 } from 'lucide-react'
import { Avatar, PriorityBadge, StatusBadge, Tag } from '@/components/common/Badges'
import { Field } from '@/components/common/Controls'
import { Modal } from '@/components/common/Modal'
import { useMembers, useProjectMap, useTaskActions } from '@/hooks'
import { useDataStore } from '@/store/useDataStore'
import { useUIStore } from '@/store/useUIStore'

export function TaskDetailsModal() {
  const id = useUIStore((s) => s.viewTaskId)
  const close = useUIStore((s) => s.closeTaskView)
  const openTaskForm = useUIStore((s) => s.openTaskForm)
  const task = useDataStore((s) => s.tasks.find((t) => t.id === id))
  const updateTask = useDataStore((s) => s.updateTask)
  const projects = useProjectMap()
  const members = useMembers()
  const { confirmDelete } = useTaskActions()

  if (!task) return null

  return (
    <Modal title={task.title} onClose={close}>
      <p className="whitespace-pre-wrap break-words text-muted">{task.description || 'No description.'}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
        {task.tags.map((t) => <Tag key={t}>{t}</Tag>)}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-[13px]">
        <div><dt className="text-xs text-muted">Project</dt><dd>{projects.get(task.projectId)?.name ?? 'Unknown'}</dd></div>
        <div>
          <dt className="text-xs text-muted">Assignee</dt>
          <dd className="flex items-center gap-1.5"><Avatar memberId={task.assignee} size={18} />{members.find((m) => m.id === task.assignee)?.name ?? 'Unassigned'}</dd>
        </div>
      </dl>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Field label="Due date">
          <input type="date" className="input" value={task.dueDate} onChange={(e) => updateTask(task.id, { dueDate: e.target.value })} />
        </Field>
        <Field label="Scheduled for">
          <input type="date" className="input" value={task.scheduledDate} onChange={(e) => updateTask(task.id, { scheduledDate: e.target.value })} />
        </Field>
      </div>
      <div className="mt-5 flex justify-between">
        <button type="button" className="btn btn-ghost text-danger-fg!" onClick={() => confirmDelete(task, close)}>
          <Trash2 size={14} /> Delete
        </button>
        <button type="button" className="btn btn-primary" onClick={() => { close(); openTaskForm({ taskId: task.id }) }}>
          <Pencil size={14} /> Edit task
        </button>
      </div>
    </Modal>
  )
}
