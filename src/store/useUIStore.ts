/** Temporary UI state (which dialog is open). Deliberately not persisted. */
import { create } from 'zustand'
import type { TaskInput } from '@/types'

export interface ConfirmOptions {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
}

interface UIState {
  taskForm: { taskId?: string; defaults?: Partial<TaskInput> } | null
  projectForm: { projectId?: string } | null
  viewTaskId: string | null
  confirm: ConfirmOptions | null
  searchOpen: boolean
  openTaskForm: (options?: { taskId?: string; defaults?: Partial<TaskInput> }) => void
  openProjectForm: (projectId?: string) => void
  viewTask: (id: string) => void
  askConfirm: (options: ConfirmOptions) => void
  setSearchOpen: (open: boolean) => void
  closeTaskForm: () => void
  closeProjectForm: () => void
  closeTaskView: () => void
  closeConfirm: () => void
}

export const useUIStore = create<UIState>()((set) => ({
  taskForm: null,
  projectForm: null,
  viewTaskId: null,
  confirm: null,
  searchOpen: false,
  openTaskForm: (options = {}) => set({ taskForm: options }),
  openProjectForm: (projectId) => set({ projectForm: { projectId } }),
  viewTask: (id) => set({ viewTaskId: id }),
  askConfirm: (confirm) => set({ confirm }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  closeTaskForm: () => set({ taskForm: null }),
  closeProjectForm: () => set({ projectForm: null }),
  closeTaskView: () => set({ viewTaskId: null }),
  closeConfirm: () => set({ confirm: null }),
}))
