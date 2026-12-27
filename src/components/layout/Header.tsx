import { Menu, Plus, Search } from 'lucide-react'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { useUIStore } from '@/store/useUIStore'
import { Breadcrumbs } from './Breadcrumbs'

export function Header({ onMenu }: { onMenu: () => void }) {
  const setSearchOpen = useUIStore((s) => s.setSearchOpen)
  const openTaskForm = useUIStore((s) => s.openTaskForm)

  return (
    <header className="sticky top-0 z-20 flex h-13 items-center gap-2 border-b border-line bg-surface px-3 sm:px-5">
      <button type="button" className="btn btn-ghost btn-icon lg:hidden" onClick={onMenu} aria-label="Open navigation">
        <Menu size={18} />
      </button>
      <Breadcrumbs />
      <div className="ml-auto flex items-center gap-1.5">
        <button type="button" className="btn btn-secondary btn-icon md:w-56 md:justify-start md:px-2.5 md:text-muted!" onClick={() => setSearchOpen(true)} aria-label="Search (Ctrl K)">
          <Search size={14} />
          <span className="hidden font-normal md:inline">Search…</span>
          <kbd className="ml-auto hidden rounded border border-line px-1 text-[10px] md:inline">Ctrl K</kbd>
        </button>
        <ThemeToggle />
        <button type="button" className="btn btn-primary max-sm:w-8 max-sm:px-0" onClick={() => openTaskForm()} aria-label="New task">
          <Plus size={15} />
          <span className="hidden sm:inline">New task</span>
        </button>
      </div>
    </header>
  )
}
