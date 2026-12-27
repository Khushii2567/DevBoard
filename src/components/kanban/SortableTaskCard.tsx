import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { TaskCard } from '@/components/tasks/TaskCard'
import type { Task } from '@/types'

export function SortableTaskCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })

  return (
    // Pointer and touch drags work anywhere on the card; keyboard dragging starts from the grip.
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`cursor-grab select-none ${isDragging ? 'opacity-40' : ''}`}
      data-task={task.title}
      {...listeners}
    >
      <TaskCard
        task={task}
        handle={
          <button type="button" ref={setActivatorNodeRef} {...attributes} className="-mr-1 rounded p-0.5 text-muted hover:text-fg" aria-label={`Drag ${task.title}`}>
            <GripVertical size={14} />
          </button>
        }
      />
    </li>
  )
}
