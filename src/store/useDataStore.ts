/**
 * Single source of truth for projects, tasks and activity.
 * Pages never store statistics; they derive them from this store,
 * so every screen updates automatically after any change.
 */
import { toast } from 'sonner'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CURRENT_USER_ID, STATUS_META } from '@/constants'
import { createSeedData } from '@/data/seed'
import type { Activity, ActivityKind, Project, ProjectInput, Task, TaskInput, TaskStatus } from '@/types'
import { storedDataSchema } from '@/utils/schemas'
import { appStorage } from './storage'
import { useSettingsStore } from './useSettingsStore'

interface DataState {
  projects: Project[]
  tasks: Task[]
  activities: Activity[]
  addTask: (input: TaskInput) => void
  updateTask: (id: string, patch: Partial<TaskInput>) => void
  moveTask: (id: string, status: TaskStatus, position?: { beforeId?: string; afterId?: string }) => void
  deleteTask: (id: string) => void
  addProject: (input: ProjectInput) => string
  updateProject: (id: string, input: ProjectInput) => void
  deleteProject: (id: string) => void
  resetDemoData: () => void
}

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
const now = () => new Date().toISOString()

const notify = (message: string) => {
  if (useSettingsStore.getState().actionToasts) toast.success(message)
}

const logged = (activities: Activity[], kind: ActivityKind, message: string, projectId: string): Activity[] =>
  [{ id: newId('a'), kind, message, projectId, actorId: CURRENT_USER_ID, createdAt: now() }, ...activities].slice(0, 100)

/** Keeps completedAt in step with the status. */
const applyPatch = (task: Task, patch: Partial<TaskInput>): Task => {
  const status = patch.status ?? task.status
  return {
    ...task,
    ...patch,
    updatedAt: now(),
    completedAt: status === 'done' ? (task.completedAt ?? now()) : null,
  }
}

const describeChange = (before: Task, after: Task): [ActivityKind, string] => {
  if (before.status === after.status) return ['updated', `updated “${after.title}”`]
  if (after.status === 'done') return ['completed', `completed “${after.title}”`]
  return ['moved', `moved “${after.title}” to ${STATUS_META[after.status].label}`]
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      ...createSeedData(),

      addTask: (input) => {
        const stamp = now()
        const task: Task = { ...input, id: newId('t'), createdAt: stamp, updatedAt: stamp, completedAt: input.status === 'done' ? stamp : null }
        set((s) => ({
          tasks: [task, ...s.tasks],
          activities: logged(s.activities, 'created', `created “${task.title}”`, task.projectId),
        }))
        notify('Task created')
      },

      updateTask: (id, patch) => {
        const before = get().tasks.find((t) => t.id === id)
        if (!before) {
          toast.error('That task no longer exists')
          return
        }
        const after = applyPatch(before, patch)
        const [kind, message] = describeChange(before, after)
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? after : t)),
          activities: logged(s.activities, kind, message, after.projectId),
        }))
        notify(kind === 'completed' ? 'Task completed' : 'Task updated')
      },

      // Array order is the Kanban order, so moving = removing and re-inserting.
      moveTask: (id, status, position) => {
        const before = get().tasks.find((t) => t.id === id)
        if (!before) return
        const changedColumn = before.status !== status
        const after = changedColumn ? applyPatch(before, { status }) : before
        set((s) => {
          const tasks = s.tasks.filter((t) => t.id !== id)
          let index = s.tasks.findIndex((t) => t.id === id)
          const beforeIndex = tasks.findIndex((t) => t.id === position?.beforeId)
          const afterIndex = tasks.findIndex((t) => t.id === position?.afterId)
          if (beforeIndex >= 0) index = beforeIndex
          else if (afterIndex >= 0) index = afterIndex + 1
          tasks.splice(index, 0, after)
          if (!changedColumn) return { tasks }
          const [kind, message] = describeChange(before, after)
          return { tasks, activities: logged(s.activities, kind, message, after.projectId) }
        })
        if (changedColumn) notify(`Moved to ${STATUS_META[status].label}`)
      },

      deleteTask: (id) => {
        const task = get().tasks.find((t) => t.id === id)
        if (!task) return
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== id),
          activities: logged(s.activities, 'deleted', `deleted “${task.title}”`, task.projectId),
        }))
        notify('Task deleted')
      },

      addProject: (input) => {
        const stamp = now()
        const project: Project = { ...input, id: newId('p'), createdAt: stamp, updatedAt: stamp }
        set((s) => ({
          projects: [project, ...s.projects],
          activities: logged(s.activities, 'created', `created project “${project.name}”`, project.id),
        }))
        notify('Project created')
        return project.id
      },

      updateProject: (id, input) => {
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, ...input, updatedAt: now() } : p)),
          activities: logged(s.activities, 'updated', `updated project “${input.name}”`, id),
        }))
        notify('Project updated')
      },

      deleteProject: (id) => {
        const project = get().projects.find((p) => p.id === id)
        if (!project) return
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          tasks: s.tasks.filter((t) => t.projectId !== id),
          activities: logged(s.activities, 'deleted', `deleted project “${project.name}”`, id),
        }))
        notify('Project deleted')
      },

      resetDemoData: () => set(createSeedData()),
    }),
    {
      name: 'devboard:data',
      version: 1,
      storage: appStorage(),
      partialize: ({ projects, tasks, activities }) => ({ projects, tasks, activities }),
      // Reject stored data that doesn't match the schema and fall back to demo data.
      merge: (persisted, current) => {
        if (persisted === undefined) return current
        const parsed = storedDataSchema.safeParse(persisted)
        if (parsed.success) return { ...current, ...parsed.data }
        queueMicrotask(() => toast.error('Saved data was invalid, so demo data was loaded.'))
        return current
      },
    },
  ),
)

// Save the demo data on the first visit so later visits keep the same dates.
useDataStore.setState({})

// Keep multiple open tabs in step with each other.
window.addEventListener('storage', (event) => {
  if (event.key === 'devboard:data') void useDataStore.persist.rehydrate()
})
