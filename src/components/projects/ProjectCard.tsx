import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, PriorityBadge, StatusBadge } from '@/components/common/Badges'
import { ProgressBar } from '@/components/common/Display'
import { useProjectActions } from '@/hooks'
import { useUIStore } from '@/store/useUIStore'
import type { Project, ProjectView, Task } from '@/types'
import { formatDay, todayKey } from '@/utils/date'
import { progressOf } from '@/utils/tasks'

export function ProjectCard({ project, tasks, view }: { project: Project; tasks: Task[]; view: ProjectView }) {
  const openProjectForm = useUIStore((s) => s.openProjectForm)
  const { confirmDelete } = useProjectActions()
  const { total, completed, percent } = progressOf(tasks)
  const late = project.status !== 'completed' && project.deadline < todayKey()
  const grid = view === 'grid'

  return (
    <article className={grid ? 'panel flex flex-col p-4 hover:border-line-strong' : 'flex flex-col gap-3 p-4 hover:bg-subtle/50 lg:flex-row lg:items-center lg:gap-6'}>
      <div className={`min-w-0 ${grid ? '' : 'lg:flex-1'}`}>
        <div className="flex items-start gap-2">
          <span className="mt-1 size-3 shrink-0 rounded-sm" style={{ background: project.color }} aria-hidden />
          <h2 className="min-w-0 flex-1 break-words font-semibold">
            <Link to={`/projects/${project.id}`} className="hover:underline">{project.name}</Link>
          </h2>
        </div>
        <p className={`mt-1.5 text-[13px] text-muted ${grid ? 'line-clamp-2 min-h-10' : 'truncate'}`}>{project.description}</p>
      </div>
      <div className={`flex items-center gap-2.5 ${grid ? 'mt-3' : ''}`}>
        <StatusBadge status={project.status} />
        <PriorityBadge priority={project.priority} />
      </div>
      <div className={grid ? 'mt-4' : 'lg:w-40'}>
        <div className="mb-1.5 flex justify-between text-xs text-muted">
          <span>{completed}/{total} tasks</span>
          <span className="tabular-nums">{percent}%</span>
        </div>
        <ProgressBar value={percent} color={project.color} label={`${project.name} progress`} />
      </div>
      <div className={`flex items-center gap-2 ${grid ? 'mt-4 border-t border-line pt-3' : ''}`}>
        <div className="flex -space-x-1.5">{project.memberIds.map((id) => <Avatar key={id} memberId={id} />)}</div>
        <span className={`ml-auto whitespace-nowrap text-xs ${late ? 'text-danger-fg' : 'text-muted'}`}>Due {formatDay(project.deadline, 'd MMM yyyy')}</span>
        <button type="button" className="btn btn-ghost btn-icon" aria-label={`Edit ${project.name}`} onClick={() => openProjectForm(project.id)}><Pencil size={14} /></button>
        <button type="button" className="btn btn-ghost btn-icon" aria-label={`Delete ${project.name}`} onClick={() => confirmDelete(project)}><Trash2 size={14} /></button>
      </div>
    </article>
  )
}
