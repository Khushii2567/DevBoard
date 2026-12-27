import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import { CURRENT_USER_ID, TEAMMATES } from '@/constants'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { useUIStore } from '@/store/useUIStore'
import type { Member, Task } from '@/types'
import { isDueToday, isOverdue } from '@/utils/tasks'

export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}

/** Applies the chosen theme and returns whether dark mode is on. */
export function useTheme() {
  const theme = useSettingsStore((s) => s.theme)
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  const isDark = theme === 'dark' || (theme === 'system' && systemDark)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  return isDark
}

export function useMembers(): Member[] {
  const name = useSettingsStore((s) => s.name)
  const color = useSettingsStore((s) => s.avatarColor)
  return useMemo(() => [{ id: CURRENT_USER_ID, name, role: 'You', color }, ...TEAMMATES], [name, color])
}

export function useProjectMap() {
  const projects = useDataStore((s) => s.projects)
  return useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects])
}

export function useSearchShortcut() {
  const setSearchOpen = useUIStore((s) => s.setSearchOpen)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setSearchOpen])
}

export function useDeadlineReminder() {
  useEffect(() => {
    if (!useSettingsStore.getState().deadlineReminders) return
    const mine = useDataStore.getState().tasks.filter((t) => t.assignee === CURRENT_USER_ID)
    const overdue = mine.filter(isOverdue).length
    const today = mine.filter(isDueToday).length
    if (overdue || today) {
      // The fixed id stops React StrictMode from showing it twice.
      toast.warning(`${today} due today, ${overdue} overdue`, { id: 'deadline-reminder' })
    }
  }, [])
}

export function useTaskActions() {
  const askConfirm = useUIStore((s) => s.askConfirm)
  const deleteTask = useDataStore((s) => s.deleteTask)
  return {
    confirmDelete: (task: Task, after?: () => void) =>
      askConfirm({
        title: 'Delete task?',
        message: `“${task.title}” will be permanently removed.`,
        confirmLabel: 'Delete task',
        onConfirm: () => {
          deleteTask(task.id)
          after?.()
        },
      }),
  }
}

export function useProjectActions() {
  const askConfirm = useUIStore((s) => s.askConfirm)
  const deleteProject = useDataStore((s) => s.deleteProject)
  return {
    confirmDelete: (project: { id: string; name: string }, after?: () => void) => {
      const count = useDataStore.getState().tasks.filter((t) => t.projectId === project.id).length
      askConfirm({
        title: 'Delete project?',
        message: `“${project.name}” and its ${count} task(s) will be permanently removed.`,
        confirmLabel: 'Delete project',
        onConfirm: () => {
          after?.()
          deleteProject(project.id)
        },
      })
    },
  }
}
