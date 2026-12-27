import { List, Plus, Table2 } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FilterDropdown, SearchBar, Segmented } from '@/components/common/Controls'
import { EmptyState, PageHeader } from '@/components/common/Display'
import { priorityOptions, statusOptions } from '@/components/tasks/TaskControls'
import { TaskList } from '@/components/tasks/TaskList'
import { TaskTable } from '@/components/tasks/TaskTable'
import { CURRENT_USER_ID } from '@/constants'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { useUIStore } from '@/store/useUIStore'
import type { Task } from '@/types'
import { isDone, isDueToday, isOverdue, matchesQuery, sortTasks } from '@/utils/tasks'

const TABS = {
  all: { label: 'All', match: () => true },
  assigned: { label: 'Assigned to me', match: (t: Task) => t.assignee === CURRENT_USER_ID },
  today: { label: 'Due today', match: isDueToday },
  overdue: { label: 'Overdue', match: isOverdue },
  completed: { label: 'Completed', match: isDone },
}
type Tab = keyof typeof TABS
type SortKey = Parameters<typeof sortTasks>[1]

export default function TasksPage() {
  const { tasks, projects } = useDataStore()
  const view = useSettingsStore((s) => s.taskView)
  const update = useSettingsStore((s) => s.update)
  const openTaskForm = useUIStore((s) => s.openTaskForm)
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [projectId, setProjectId] = useState('all')
  const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({ key: 'dueDate', direction: 'asc' })

  const requested = params.get('tab') ?? 'all'
  const tab: Tab = requested in TABS ? (requested as Tab) : 'all'

  const visible = sortTasks(
    tasks.filter(
      (t) =>
        TABS[tab].match(t) &&
        (status === 'all' || t.status === status) &&
        (priority === 'all' || t.priority === priority) &&
        (projectId === 'all' || t.projectId === projectId) &&
        matchesQuery(query, t.title, t.description, t.tags.join(' ')),
    ),
    sort.key,
    sort.direction,
  )

  const toggleSort = (key: string) =>
    setSort((s) => ({ key: key as SortKey, direction: s.key === key && s.direction === 'asc' ? 'desc' : 'asc' }))

  return (
    <>
      <PageHeader
        title="My Tasks"
        description={`${visible.length} tasks shown`}
        actions={<button type="button" className="btn btn-primary" onClick={() => openTaskForm()}><Plus size={14} /> New task</button>}
      />
      <div className="mb-3">
        <Segmented
          label="Task groups"
          value={tab}
          onChange={(value) => setParams(value === 'all' ? {} : { tab: value }, { replace: true })}
          options={(Object.keys(TABS) as Tab[]).map((key) => ({
            value: key,
            label: <>{TABS[key].label} <span className="text-xs text-muted tabular-nums">{tasks.filter(TABS[key].match).length}</span></>,
          }))}
        />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBar value={query} onChange={setQuery} placeholder="Search tasks" />
        <FilterDropdown label="Filter by status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'All statuses' }, ...statusOptions]} />
        <FilterDropdown label="Filter by priority" value={priority} onChange={setPriority} options={[{ value: 'all', label: 'All priorities' }, ...priorityOptions]} />
        <FilterDropdown label="Filter by project" value={projectId} onChange={setProjectId} options={[{ value: 'all', label: 'All projects' }, ...projects.map((p) => ({ value: p.id, label: p.name }))]} />
        <FilterDropdown
          label="Sort tasks"
          value={`${sort.key}:${sort.direction}`}
          onChange={(value) => {
            const [key, direction] = value.split(':')
            setSort({ key: key as SortKey, direction: direction as 'asc' | 'desc' })
          }}
          options={[
            { value: 'dueDate:asc', label: 'Due date: soonest' },
            { value: 'dueDate:desc', label: 'Due date: latest' },
            { value: 'priority:desc', label: 'Priority: highest' },
            { value: 'priority:asc', label: 'Priority: lowest' },
            { value: 'created:desc', label: 'Newest first' },
            { value: 'created:asc', label: 'Oldest first' },
            { value: 'title:asc', label: 'Title A–Z' },
            { value: 'title:desc', label: 'Title Z–A' },
            { value: 'status:asc', label: 'Status: backlog first' },
            { value: 'status:desc', label: 'Status: done first' },
          ]}
        />
        <div className="ml-auto">
          <Segmented
            label="Task layout"
            value={view}
            onChange={(taskView) => update({ taskView })}
            options={[
              { value: 'table', label: <Table2 size={14} />, name: 'Table view' },
              { value: 'list', label: <List size={14} />, name: 'List view' },
            ]}
          />
        </div>
      </div>
      {!visible.length ? (
        <div className="panel"><EmptyState title="No tasks here" description="Nothing matches this tab and these filters." /></div>
      ) : view === 'table' ? (
        <TaskTable tasks={visible} sort={sort} onSort={toggleSort} />
      ) : (
        <div className="panel p-4"><TaskList tasks={visible} /></div>
      )}
    </>
  )
}
