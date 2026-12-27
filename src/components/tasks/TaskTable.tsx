import { Avatar } from '@/components/common/Badges'
import { DataTable, type Column } from '@/components/common/DataTable'
import { useProjectMap } from '@/hooks'
import { useUIStore } from '@/store/useUIStore'
import type { Task } from '@/types'
import { formatDay } from '@/utils/date'
import { isDone, isOverdue } from '@/utils/tasks'
import { CompleteToggle, PrioritySelect, RowActions, StatusSelect } from './TaskControls'

interface TaskTableProps {
  tasks: Task[]
  sort: { key: string; direction: 'asc' | 'desc' }
  onSort: (key: string) => void
}

export function TaskTable({ tasks, sort, onSort }: TaskTableProps) {
  const projects = useProjectMap()
  const viewTask = useUIStore((s) => s.viewTask)

  const columns: Column<Task>[] = [
    {
      id: 'title', header: 'Task', sortable: true, className: 'w-full',
      cell: (task) => (
        <div className="flex items-center gap-2.5">
          <CompleteToggle task={task} />
          <button type="button" onClick={() => viewTask(task.id)} className={`text-left font-medium hover:underline ${isDone(task) ? 'text-muted line-through' : ''}`}>{task.title}</button>
        </div>
      ),
    },
    { id: 'project', header: 'Project', cell: (t) => <span className="whitespace-nowrap text-muted">{projects.get(t.projectId)?.name}</span> },
    { id: 'status', header: 'Status', sortable: true, cell: (t) => <StatusSelect task={t} /> },
    { id: 'priority', header: 'Priority', sortable: true, cell: (t) => <PrioritySelect task={t} /> },
    {
      id: 'dueDate', header: 'Due', sortable: true,
      cell: (t) => <span className={`whitespace-nowrap ${isOverdue(t) ? 'font-medium text-danger-fg' : 'text-muted'}`}>{t.dueDate ? formatDay(t.dueDate) : '—'}</span>,
    },
    { id: 'assignee', header: 'Who', cell: (t) => <Avatar memberId={t.assignee} /> },
    { id: 'actions', header: 'Actions', className: 'text-right', cell: (t) => <RowActions task={t} /> },
  ]

  return <DataTable caption="Tasks" columns={columns} rows={tasks} rowKey={(t) => t.id} sort={sort} onSort={onSort} />
}
