import { differenceInCalendarDays } from 'date-fns'
import { FolderX, Pencil, Plus, SquareKanban, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Avatar, PriorityBadge, StatusBadge } from '@/components/common/Badges'
import { ActivityTimeline, EmptyState, PageHeader, Panel, ProgressBar, StatCard, StatGroup } from '@/components/common/Display'
import { TaskList } from '@/components/tasks/TaskList'
import { useMembers, useProjectActions } from '@/hooks'
import { useDataStore } from '@/store/useDataStore'
import { useUIStore } from '@/store/useUIStore'
import { formatDay, parseDate } from '@/utils/date'
import { isDone, isOverdue, progressOf } from '@/utils/tasks'

export default function ProjectDetailsPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { projects, tasks, activities } = useDataStore()
  const openTaskForm = useUIStore((s) => s.openTaskForm)
  const openProjectForm = useUIStore((s) => s.openProjectForm)
  const members = useMembers()
  const { confirmDelete } = useProjectActions()
  const project = projects.find((p) => p.id === projectId)

  if (!project) {
    return (
      <EmptyState icon={FolderX} title="Project not found" description="It may have been deleted." action={<Link to="/projects" className="btn btn-primary">Back to projects</Link>} />
    )
  }

  const own = tasks.filter((t) => t.projectId === project.id)
  const { total, completed, percent } = progressOf(own)
  const deadline = parseDate(project.deadline)
  const daysLeft = deadline ? differenceInCalendarDays(deadline, new Date()) : null

  return (
    <>
      <PageHeader
        title={project.name}
        actions={
          <>
            <button type="button" className="btn btn-primary" onClick={() => openTaskForm({ defaults: { projectId: project.id } })}><Plus size={14} /> Add task</button>
            <Link to={`/board?project=${project.id}`} className="btn btn-secondary"><SquareKanban size={14} /> Board</Link>
            <button type="button" className="btn btn-secondary" onClick={() => openProjectForm(project.id)}><Pencil size={14} /> Edit</button>
            <button type="button" className="btn btn-secondary btn-icon" aria-label="Delete project" onClick={() => confirmDelete(project, () => navigate('/projects'))}><Trash2 size={14} /></button>
          </>
        }
      />
      <section className="panel mb-4 p-4" aria-label="Project overview">
        <p className="max-w-3xl break-words">{project.description}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted">
          <StatusBadge status={project.status} />
          <PriorityBadge priority={project.priority} />
          <span>Started {formatDay(project.startDate, 'd MMM yyyy')}</span>
          <span>Deadline {formatDay(project.deadline, 'd MMM yyyy')}</span>
          {daysLeft !== null && project.status !== 'completed' && (
            <span className={daysLeft < 0 ? 'text-danger-fg' : ''}>{daysLeft < 0 ? `${-daysLeft} days overdue` : `${daysLeft} days left`}</span>
          )}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={percent} color={project.color} />
          <span className="text-xs font-medium tabular-nums">{percent}%</span>
        </div>
      </section>
      <StatGroup>
        <StatCard label="Total tasks" value={total} />
        <StatCard label="Completed" value={completed} />
        <StatCard label="In progress" value={own.filter((t) => !isDone(t) && t.status === 'in-progress').length} />
        <StatCard label="Overdue" value={own.filter(isOverdue).length} tone="danger" />
      </StatGroup>
      <div className="mt-4 grid items-start gap-4 xl:grid-cols-3">
        <Panel title="Tasks" className="xl:col-span-2">
          {own.length ? <TaskList tasks={own} /> : (
            <EmptyState title="No tasks yet" description="Break this project into its first task." action={<button type="button" className="btn btn-primary" onClick={() => openTaskForm({ defaults: { projectId: project.id } })}>Add task</button>} />
          )}
        </Panel>
        <div className="space-y-4">
          <Panel title="Team">
            <ul className="space-y-3">
              {members.filter((m) => project.memberIds.includes(m.id)).map((m) => (
                <li key={m.id} className="flex items-center gap-2.5">
                  <Avatar memberId={m.id} size={28} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">{m.name}</span>
                    <span className="block text-xs text-muted">{m.role}</span>
                  </span>
                  <span className="text-xs text-muted">{own.filter((t) => t.assignee === m.id && !isDone(t)).length} open</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Project activity">
            <ActivityTimeline activities={activities.filter((a) => a.projectId === project.id).slice(0, 8)} />
          </Panel>
        </div>
      </div>
    </>
  )
}
