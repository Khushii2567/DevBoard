/**
 * While dragging we keep a local "draft" of the columns so cards can move live.
 * The store (and LocalStorage) is updated once, when the card is dropped.
 */
import {
  closestCorners, DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor,
  useSensor, useSensors, type DragEndEvent, type DragOverEvent,
} from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useMemo, useState } from 'react'
import { TaskCard } from '@/components/tasks/TaskCard'
import { useDataStore } from '@/store/useDataStore'
import { TASK_STATUSES, type Task, type TaskStatus } from '@/types'
import { KanbanColumn } from './KanbanColumn'

type Columns = Record<TaskStatus, string[]>

const findColumn = (columns: Columns, id: string): TaskStatus | undefined =>
  TASK_STATUSES.find((status) => status === id || columns[status].includes(id))

export function KanbanBoard({ tasks, projectId }: { tasks: Task[]; projectId?: string }) {
  const moveTask = useDataStore((s) => s.moveTask)
  const [draft, setDraft] = useState<Columns | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    // A small distance / delay lets normal clicks and touch scrolling keep working.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const byId = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks])
  const stored = useMemo(
    () => Object.fromEntries(TASK_STATUSES.map((s) => [s, tasks.filter((t) => t.status === s).map((t) => t.id)])) as Columns,
    [tasks],
  )
  const columns = draft ?? stored
  const activeTask = activeId ? byId.get(activeId) : undefined

  const reset = () => {
    setDraft(null)
    setActiveId(null)
  }

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return
    setDraft((current) => {
      const base = current ?? stored
      const id = String(active.id)
      const from = findColumn(base, id)
      const to = findColumn(base, String(over.id))
      if (!from || !to || from === to) return current
      const target = [...base[to]]
      const overIndex = target.indexOf(String(over.id))
      target.splice(overIndex < 0 ? target.length : overIndex, 0, id)
      return { ...base, [from]: base[from].filter((x) => x !== id), [to]: target }
    })
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const id = String(active.id)
    const status = findColumn(columns, id)
    if (over && status) {
      let ids = columns[status]
      const overIndex = ids.indexOf(String(over.id))
      if (overIndex >= 0) ids = arrayMove(ids, ids.indexOf(id), overIndex)
      const index = ids.indexOf(id)
      // Position relative to visible neighbours, so it stays correct with filters on.
      moveTask(id, status, { beforeId: ids[index + 1], afterId: ids[index - 1] })
    }
    reset()
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={({ active }) => setActiveId(String(active.id))}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={reset}
    >
      <div className={`-mx-4 flex gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0 ${activeId ? '' : 'snap-x'}`}>
        {TASK_STATUSES.map((status) => (
          <KanbanColumn key={status} status={status} projectId={projectId} tasks={columns[status].flatMap((id) => byId.get(id) ?? [])} />
        ))}
      </div>
      <DragOverlay>{activeTask ? <div className="rounded-md shadow-lg"><TaskCard task={activeTask} /></div> : null}</DragOverlay>
    </DndContext>
  )
}
