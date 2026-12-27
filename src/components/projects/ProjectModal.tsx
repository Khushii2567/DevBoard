import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Field } from '@/components/common/Controls'
import { Modal } from '@/components/common/Modal'
import { CURRENT_USER_ID, PRIORITY_META, PROJECT_COLORS, PROJECT_STATUS_META } from '@/constants'
import { useMembers } from '@/hooks'
import { useDataStore } from '@/store/useDataStore'
import { useUIStore } from '@/store/useUIStore'
import { PRIORITIES, PROJECT_STATUSES } from '@/types'
import { offsetKey, todayKey } from '@/utils/date'
import { projectFormSchema, type ProjectFormValues } from '@/utils/schemas'

export function ProjectModal() {
  const form = useUIStore((s) => s.projectForm)
  return form ? <ProjectForm key={form.projectId ?? 'new'} projectId={form.projectId} /> : null
}

function ProjectForm({ projectId }: { projectId?: string }) {
  const close = useUIStore((s) => s.closeProjectForm)
  const project = useDataStore((s) => s.projects.find((p) => p.id === projectId))
  const addProject = useDataStore((s) => s.addProject)
  const updateProject = useDataStore((s) => s.updateProject)
  const members = useMembers()
  const navigate = useNavigate()

  const { register, handleSubmit, control, formState: { errors } } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: project ?? {
      name: '', description: '', status: 'planning', priority: 'medium',
      startDate: todayKey(), deadline: offsetKey(30), color: PROJECT_COLORS[0], memberIds: [CURRENT_USER_ID],
    },
  })
  const color = useWatch({ control, name: 'color' })

  const onSubmit = (values: ProjectFormValues) => {
    if (project) {
      updateProject(project.id, values)
      close()
    } else {
      const id = addProject(values)
      close()
      navigate(`/projects/${id}`)
    }
  }

  return (
    <Modal title={project ? 'Edit project' : 'New project'} onClose={close}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-2 gap-3">
        <Field label="Project name" error={errors.name?.message} className="col-span-2">
          <input className="input" autoFocus {...register('name')} />
        </Field>
        <Field label="Description" error={errors.description?.message} className="col-span-2">
          <textarea className="input" rows={3} {...register('description')} />
        </Field>
        <Field label="Status">
          <select className="input" {...register('status')}>
            {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{PROJECT_STATUS_META[s].label}</option>)}
          </select>
        </Field>
        <Field label="Priority">
          <select className="input" {...register('priority')}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_META[p].label}</option>)}
          </select>
        </Field>
        <Field label="Start date" error={errors.startDate?.message}>
          <input type="date" className="input" {...register('startDate')} />
        </Field>
        <Field label="Deadline" error={errors.deadline?.message}>
          <input type="date" className="input" {...register('deadline')} />
        </Field>
        <fieldset className="col-span-2">
          <legend className="mb-1.5 text-xs font-medium text-muted">Project colour</legend>
          <div className="flex flex-wrap gap-2">
            {PROJECT_COLORS.map((c) => (
              <label key={c} className="relative flex size-6 cursor-pointer items-center justify-center rounded-md has-focus-visible:outline-2 has-focus-visible:outline-accent" style={{ background: c }}>
                <input type="radio" value={c} className="sr-only" aria-label={`Colour ${c}`} {...register('color')} />
                {color === c && <Check size={14} className="text-white" aria-hidden />}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="col-span-2">
          <legend className="mb-1.5 text-xs font-medium text-muted">Team members</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {members.map((m) => (
              <label key={m.id} className="flex items-center gap-1.5 text-[13px]">
                <input type="checkbox" value={m.id} className="accent-accent" {...register('memberIds')} />
                {m.name}
              </label>
            ))}
          </div>
          {errors.memberIds && <p role="alert" className="mt-1 text-xs text-danger-fg">{errors.memberIds.message}</p>}
        </fieldset>
        <div className="col-span-2 mt-2 flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
          <button type="submit" className="btn btn-primary">{project ? 'Save changes' : 'Create project'}</button>
        </div>
      </form>
    </Modal>
  )
}
