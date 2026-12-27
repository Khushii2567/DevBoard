import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarSeriesChart, CategoryChart, LineSeriesChart } from '@/components/analytics/Charts'
import { Segmented } from '@/components/common/Controls'
import { EmptyState, PageHeader, Panel, ProgressBar, StatCard, StatGroup } from '@/components/common/Display'
import { useDataStore } from '@/store/useDataStore'
import { byPriority, byStatus, completionTrend, dailyActivity, isDone, isOverdue, monthlyCompleted, progressOf, tasksInRange } from '@/utils/tasks'
import { parseDate } from '@/utils/date'
import { differenceInCalendarDays } from 'date-fns'

const RANGES = { '7': 'Last 7 days', '30': 'Last 30 days', '90': 'Last 90 days', all: 'All time' }
type Range = keyof typeof RANGES

const completedSeries = { key: 'completed', name: 'Completed', color: 'var(--accent)' }
const createdSeries = { key: 'created', name: 'Created', color: 'var(--muted)' }

export default function AnalyticsPage() {
  const { tasks, projects } = useDataStore()
  const [range, setRange] = useState<Range>('30')
  const days = range === 'all' ? null : Number(range)

  const scoped = useMemo(() => tasksInRange(tasks, days), [tasks, days])
  const trend = useMemo(() => {
    // "All time" spans back to the oldest task.
    const oldest = tasks.reduce((max, t) => {
      const date = parseDate(t.createdAt)
      return date ? Math.max(max, differenceInCalendarDays(new Date(), date) + 1) : max
    }, 1)
    return completionTrend(tasks, days ?? oldest)
  }, [tasks, days])
  const weekly = useMemo(() => dailyActivity(tasks, 7), [tasks])
  const monthly = useMemo(() => monthlyCompleted(tasks), [tasks])

  // "Completed in range" counts completion dates, not merely tasks that are done.
  const completed = trend.at(-1)?.completed ?? 0
  const rate = progressOf(scoped)

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Every figure is calculated from your current tasks."
        actions={<Segmented<Range> label="Date range" value={range} onChange={setRange} options={(Object.keys(RANGES) as Range[]).map((value) => ({ value, label: RANGES[value] }))} />}
      />
      <StatGroup>
        <StatCard label="Tasks completed" value={completed} hint={RANGES[range]} />
        <StatCard label="Completion rate" value={`${rate.percent}%`} hint={`${rate.completed} of ${rate.total} tasks active in range`} />
        <StatCard label="Overdue now" value={tasks.filter(isOverdue).length} hint="Open and past due" tone="danger" />
        <StatCard label="Open tasks" value={tasks.filter((t) => !isDone(t)).length} hint="Across all projects" />
      </StatGroup>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title={`Completion trend (${RANGES[range].toLowerCase()})`} className="xl:col-span-2">
          <LineSeriesChart data={trend} series={[completedSeries, createdSeries]} label="Cumulative tasks created and completed" />
        </Panel>
        <Panel title="Weekly productivity (last 7 days)">
          <BarSeriesChart data={weekly} series={[completedSeries, createdSeries]} label="Daily completed and created tasks" />
        </Panel>
        <Panel title="Monthly productivity (last 6 months)">
          <BarSeriesChart data={monthly} series={[completedSeries]} label="Tasks completed per month" />
        </Panel>
        <Panel title="Tasks by status (in range)">
          <CategoryChart data={byStatus(scoped)} label="Tasks by status" height={220} />
        </Panel>
        <Panel title="Tasks by priority (in range)">
          <CategoryChart data={byPriority(scoped)} label="Tasks by priority" height={220} />
        </Panel>
        <Panel title="Progress by project" className="xl:col-span-2">
          {projects.length ? (
            <ul className="space-y-3.5">
              {projects.map((p) => {
                const progress = progressOf(tasks.filter((t) => t.projectId === p.id))
                return (
                  <li key={p.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[14rem_1fr_6rem]">
                    <Link to={`/projects/${p.id}`} className="truncate text-[13px] font-medium hover:underline">{p.name}</Link>
                    <span className="text-right text-xs text-muted tabular-nums sm:order-last">{progress.completed}/{progress.total} · {progress.percent}%</span>
                    <div className="col-span-2 sm:col-span-1"><ProgressBar value={progress.percent} color={p.color} label={`${p.name} progress`} /></div>
                  </li>
                )
              })}
            </ul>
          ) : <EmptyState title="No projects" description="Create a project to see its progress." />}
        </Panel>
      </div>
    </>
  )
}
