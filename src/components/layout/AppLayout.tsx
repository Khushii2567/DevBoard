import { Suspense, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { ProjectModal } from '@/components/projects/ProjectModal'
import { TaskDetailsModal } from '@/components/tasks/TaskDetailsModal'
import { TaskModal } from '@/components/tasks/TaskModal'
import { useDeadlineReminder, useMediaQuery, useSearchShortcut, useTheme } from '@/hooks'
import { useSettingsStore } from '@/store/useSettingsStore'
import { GlobalSearch } from './GlobalSearch'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading page" className="animate-pulse space-y-4">
      <div className="h-7 w-48 rounded bg-subtle" />
      <div className="h-24 rounded-lg bg-subtle" />
      <div className="h-64 rounded-lg bg-subtle" />
    </div>
  )
}

function MobileNav({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="modal drawer w-64 max-w-[80vw] p-0"
      aria-label="Navigation"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
    >
      <Sidebar onNavigate={onClose} />
    </dialog>
  )
}

export function AppLayout() {
  const isDark = useTheme()
  const { pathname } = useLocation()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const collapsed = useSettingsStore((s) => s.sidebarCollapsed)
  const update = useSettingsStore((s) => s.update)
  const [menuOpen, setMenuOpen] = useState(false)
  useSearchShortcut()
  useDeadlineReminder()

  // Braces matter: some browsers return a Promise from scrollTo, and React would treat it as a cleanup function.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
      {isDesktop && (
        <aside className={`sticky top-0 h-dvh shrink-0 ${collapsed ? 'w-14' : 'w-60'}`}>
          <Sidebar collapsed={collapsed} onToggle={() => update({ sidebarCollapsed: !collapsed })} />
        </aside>
      )}
      {!isDesktop && menuOpen && <MobileNav onClose={() => setMenuOpen(false)} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenu={() => setMenuOpen(true)} />
        <main id="main" className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          <ErrorBoundary key={pathname}>
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
      <TaskModal />
      <TaskDetailsModal />
      <ProjectModal />
      <ConfirmDialog />
      <GlobalSearch />
      <Toaster position="bottom-right" theme={isDark ? 'dark' : 'light'} closeButton />
    </div>
  )
}
