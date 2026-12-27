import { toast } from 'sonner'
import { createJSONStorage, type StateStorage } from 'zustand/middleware'

/** LocalStorage can throw (private mode, quota) or hold broken JSON. Never let that crash the app. */
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      const value = localStorage.getItem(name)
      if (value) JSON.parse(value)
      return value
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value)
    } catch {
      toast.error('Could not save. Browser storage is full or blocked.', { id: 'storage-error' })
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name)
    } catch {
      /* nothing to clean up */
    }
  },
}

export const appStorage = <T>() => createJSONStorage<T>(() => safeStorage)
