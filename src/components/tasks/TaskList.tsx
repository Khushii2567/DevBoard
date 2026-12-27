import { Avatar, PriorityBadge } from '@/components/common/Badges'
import { useProjectMap } from '@/hooks'
import { useUIStore } from '@/store/useUIStore'
import type { Task } from '@/types'
import { relativeDay } from '@/utils/date'
import { isDone, isOverdue } from '@/utils/tasks'
import { CompleteToggle, RowActions, StatusSelect } from './TaskControls'

export function TaskList({ tasks, showControls = true }: { tasks: Task[]; showControls?: boolean }) {
  const projects = useProjectMap()
  const viewTask = useUIStore((s) => s.viewTask)

  return (
    <ul className="divide-y divide-line">
      {tasks.map((task) => (
        <li key={task.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 first:pt-0 last:pb-0">
          <CompleteToggle task={task} />
          <button type="button" className="min-w-40 flex-1 text-left" onClick={() => viewTask(task.id)}>
            <span className={`block break-words text-[13px] font-medium hover:underline ${isDone(task) ? 'text-muted line-through' : ''}`}>{task.title}</span>
            <span className="block text-xs text-muted">
              {projects.get(task.projectId)?.name}
              {task.dueDate && <span className={isOverdue(task) ? 'text-danger-fg' : ''}> · {relativeDay(task.dueDate)}</span>}
            </span>
          </button>
          <div className="ml-auto flex items-center gap-2.5">
            <PriorityBadge priority={task.priority} iconOnly />
            <Avatar memberId={task.assignee} size={20} />
            {showControls && (
              <>
                <StatusSelect task={task} />
                <RowActions task={task} />
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
