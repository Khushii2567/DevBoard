import { zodResolver } from '@hookform/resolvers/zod'
import { Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Field } from '@/components/common/Controls'
import { Modal } from '@/components/common/Modal'
import { CURRENT_USER_ID, PRIORITY_META, STATUS_META } from '@/constants'
import { useMembers, useTaskActions } from '@/hooks'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { useUIStore } from '@/store/useUIStore'
import { PRIORITIES, TASK_STATUSES } from '@/types'
import { splitTags, taskFormSchema, type TaskFormValues } from '@/utils/schemas'

export function TaskModal() {
  const form = useUIStore((s) => s.taskForm)
  // Rendering the form only while open means its state resets every time.
  return form ? <TaskForm key={form.taskId ?? 'new'} /> : null
}

function TaskForm() {
  const { taskId, defaults } = useUIStore((s) => s.taskForm) ?? {}
  const close = useUIStore((s) => s.closeTaskForm)
  const openProjectForm = useUIStore((s) => s.openProjectForm)
  const task = useDataStore((s) => s.tasks.find((t) => t.id === taskId))
  const projects = useDataStore((s) => s.projects)
  const addTask = useDataStore((s) => s.addTask)
  const updateTask = useDataStore((s) => s.updateTask)
  const defaultPriority = useSettingsStore((s) => s.defaultPriority)
  const members = useMembers()
  const { confirmDelete } = useTaskActions()

  const initial = task ?? defaults
  const { register, handleSubmit, formState: { errors } } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: initial?.title ?? '',
      description: initial?.description ?? '',
      projectId: initial?.projectId ?? projects[0]?.id ?? '',
      status: initial?.status ?? 'todo',
      priority: initial?.priority ?? defaultPriority,
      assignee: initial?.assignee ?? CURRENT_USER_ID,
      dueDate: initial?.dueDate ?? '',
      scheduledDate: initial?.scheduledDate ?? '',
      tags: initial?.tags?.join(', ') ?? '',
    },
  })

  if (!projects.length) {
    return (
      <Modal title="Create a project first" onClose={close} size="sm">
        <p className="text-muted">Every task belongs to a project.</p>
        <div className="mt-4 flex justify-end">
          <button type="button" className="btn btn-primary" onClick={() => { close(); openProjectForm() }}>New project</button>
        </div>
      </Modal>
    )
  }

  const onSubmit = (values: TaskFormValues) => {
    const input = { ...values, tags: splitTags(values.tags) }
    if (task) updateTask(task.id, input)
    else addTask(input)
    close()
  }

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={close}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-2 gap-3">
        <Field label="Title" error={errors.title?.message} className="col-span-2">
          <input className="input" autoFocus placeholder="What needs to be done?" {...register('title')} />
        </Field>
        <Field label="Description" error={errors.description?.message} className="col-span-2">
          <textarea className="input" rows={3} {...register('description')} />
        </Field>
        <Field label="Project" error={errors.projectId?.message}>
          <select className="input" {...register('projectId')}>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Assignee">
          <select className="input" {...register('assignee')}>
            <option value="">Unassigned</option>
            {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className="input" {...register('status')}>
            {TASK_STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
          </select>
        </Field>
        <Field label="Priority">
          <select className="input" {...register('priority')}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_META[p].label}</option>)}
          </select>
        </Field>
        <Field label="Due date">
          <input type="date" className="input" {...register('dueDate')} />
        </Field>
        <Field label="Scheduled for">
          <input type="date" className="input" {...register('scheduledDate')} />
        </Field>
        <Field label="Tags (comma separated)" error={errors.tags?.message} className="col-span-2">
          <input className="input" placeholder="frontend, bug" {...register('tags')} />
        </Field>
        <div className="col-span-2 mt-2 flex items-center gap-2">
          {task && (
            <button type="button" className="btn btn-ghost text-danger-fg!" onClick={() => confirmDelete(task, close)}>
              <Trash2 size={14} /> Delete
            </button>
          )}
          <button type="button" className="btn btn-secondary ml-auto" onClick={close}>Cancel</button>
          <button type="submit" className="btn btn-primary">{task ? 'Save changes' : 'Create task'}</button>
        </div>
      </form>
    </Modal>
  )
}
