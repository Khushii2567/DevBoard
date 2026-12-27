import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Settings } from '@/types'
import { appStorage } from './storage'

export const DEFAULT_SETTINGS: Settings = {
  name: 'Alex Sharma',
  email: 'alex.sharma@devboard.app',
  avatarColor: '#6366f1',
  theme: 'system',
  workspaceName: 'DevBoard',
  defaultPriority: 'medium',
  weekStartsOn: 1,
  taskView: 'table',
  projectView: 'grid',
  actionToasts: true,
  deadlineReminders: true,
  sidebarCollapsed: false,
}

interface SettingsState extends Settings {
  update: (patch: Partial<Settings>) => void
  reset: () => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => set(patch),
      reset: () => set(DEFAULT_SETTINGS),
    }),
    { name: 'devboard:settings', version: 1, storage: appStorage() },
  ),
)
