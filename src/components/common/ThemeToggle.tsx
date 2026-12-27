import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/hooks'
import { useSettingsStore } from '@/store/useSettingsStore'

export function ThemeToggle() {
  const isDark = useTheme()
  const update = useSettingsStore((s) => s.update)
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme'
  return (
    <button type="button" className="btn btn-ghost btn-icon" aria-label={label} title={label} onClick={() => update({ theme: isDark ? 'light' : 'dark' })}>
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}
