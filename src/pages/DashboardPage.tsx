import { format } from 'date-fns'
import { CalendarDays, FolderPlus, Plus, SquareKanban } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BarSeriesChart, CategoryChart } from '@/components/analytics/Charts'
import { ActivityTimeline, EmptyState, PageHeader, Panel, StatCard, StatGroup } from '@/components/common/Display'
import { TaskList } from '@/components/tasks/TaskList'
import { CURRENT_USER_ID } from '@/constants'
import { useProjectMap } from '@/hooks'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { useUIStore } from '@/store/useUIStore'
import { relativeDay, todayKey } from '@/utils/date'
import { byStatus, dailyActivity, isDone, isOverdue, progressOf, sortTasks } from '@/utils/tasks'

const greeting = () => {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}

export default function DashboardPage() {
  const { projects, tasks, activities } = useDataStore()
  const name = useSettingsStore((s) => s.name)
  const openTaskForm = useUIStore((s) => s.openTaskForm)
  const openProjectForm = useUIStore((s) => s.openProjectForm)
  const viewTask = useUIStore((s) => s.viewTask)
  const projectMap = useProjectMap()

  const week = useMemo(() => dailyActivity(tasks, 7), [tasks])
  const open = tasks.filter((t) => !isDone(t))
  const upcoming = sortTasks(open.filter((t) => t.dueDate >= todayKey()), 'dueDate', 'asc').slice(0, 5)
  const mine = sortTasks(open.filter((t) => t.assignee === CURRENT_USER_ID), 'dueDate', 'asc').slice(0, 6)
  const { completed, percent } = progressOf(tasks)

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${name.split(' ')[0]}`}
        description={format(new Date(), 'EEEE, d MMMM yyyy')}
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => openTaskForm()}><Plus size={14} /> Add task</button>
            <button type="button" className="btn btn-secondary" onClick={() => openProjectForm()}><FolderPlus size={14} /> New project</button>
            <Link to="/board" className="btn btn-secondary"><SquareKanban size={14} /> Open board</Link>
            <Link to="/calendar" className="btn btn-secondary"><CalendarDays size={14} /> Calendar</Link>
          </>
        }
      />
      <StatGroup>
        <StatCard label="Total projects" value={projects.length} hint={`${projects.filter((p) => p.status === 'active').length} active`} to="/projects" />
        <StatCard label="Active tasks" value={open.length} hint="Not yet done" to="/tasks" />
        <StatCard label="Completed tasks" value={completed} hint={`${percent}% of all tasks`} to="/tasks?tab=completed" />
        <StatCard label="Overdue tasks" value={tasks.filter(isOverdue).length} hint="Past due date" to="/tasks?tab=overdue" tone="danger" />
      </StatGroup>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Weekly productivity" className="xl:col-span-2">
          <BarSeriesChart
            data={week}
            label="Tasks created and completed in the last 7 days"
            series={[
              { key: 'completed', name: 'Completed', color: 'var(--accent)' },
              { key: 'created', name: 'Created', color: 'var(--line-strong)' },
            ]}
          />
        </Panel>
        <Panel title="Tasks by status">
          <CategoryChart data={byStatus(tasks)} label="Number of tasks in each status" height={244} />
        </Panel>

        <Panel title="My tasks" className="xl:col-span-2" action={<Link to="/tasks?tab=assigned" className="text-xs text-muted hover:text-fg">View all</Link>}>
          {mine.length ? <TaskList tasks={mine} showControls={false} /> : <EmptyState title="Nothing assigned to you" description="Tasks assigned to you appear here." />}
        </Panel>
        <Panel title="Upcoming deadlines">
          {upcoming.length ? (
            <ul className="divide-y divide-line">
              {upcoming.map((t) => (
                <li key={t.id}>
                  <button type="button" className="flex w-full items-center gap-2.5 py-2.5 text-left" onClick={() => viewTask(t.id)}>
                    <span className="size-2 shrink-0 rounded-sm" style={{ background: projectMap.get(t.projectId)?.color }} aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-[13px] hover:underline">{t.title}</span>
                    <span className="text-xs text-muted">{relativeDay(t.dueDate)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No upcoming deadlines" description="Add a due date to a task to see it here." />}
        </Panel>

        <Panel title="Recent activity" className="xl:col-span-3">
          <ActivityTimeline activities={activities.slice(0, 6)} />
        </Panel>
      </div>
    </>
  )
}
