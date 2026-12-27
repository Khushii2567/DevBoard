import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { Avatar } from '@/components/common/Badges'
import { CURRENT_USER_ID } from '@/constants'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { NAV_ITEMS } from './navigation'

interface SidebarProps {
  collapsed?: boolean
  onToggle?: () => void
  onNavigate?: () => void
}

export function Logo() {
  return <img src="/favicon.svg" alt="" className="size-6 shrink-0" />
}

export function Sidebar({ collapsed = false, onToggle, onNavigate }: SidebarProps) {
  const { workspaceName, name, email } = useSettingsStore()
  const projects = useDataStore((s) => s.projects)
  const item = ({ isActive }: { isActive: boolean }) =>
    `flex h-8 items-center gap-2.5 rounded-md px-2 text-[13px] ${collapsed ? 'justify-center' : ''} ${isActive ? 'bg-subtle font-medium text-fg' : 'text-muted hover:bg-subtle hover:text-fg'}`

  return (
    <div className="flex h-full flex-col border-r border-line bg-surface">
      <Link to="/dashboard" onClick={onNavigate} className={`flex h-13 shrink-0 items-center gap-2.5 border-b border-line px-4 ${collapsed ? 'justify-center px-0' : ''}`}>
        <Logo />
        <span className={collapsed ? 'sr-only' : 'truncate font-semibold'}>{workspaceName}</span>
      </Link>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        <nav aria-label="Main" className="space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={onNavigate} className={item} title={collapsed ? label : undefined}>
              <Icon size={16} aria-hidden />
              <span className={collapsed ? 'sr-only' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>
        {!collapsed && projects.length > 0 && (
          <nav aria-label="Projects" className="mt-5">
            <p className="px-2 pb-1 text-xs font-medium text-muted">Projects</p>
            {projects.slice(0, 6).map((p) => (
              <NavLink key={p.id} to={`/projects/${p.id}`} onClick={onNavigate} className={item}>
                <span className="size-2 shrink-0 rounded-sm" style={{ background: p.color }} aria-hidden />
                <span className="truncate">{p.name}</span>
              </NavLink>
            ))}
          </nav>
        )}
      </div>
      <div className="border-t border-line p-2">
        {onToggle && (
          <button type="button" onClick={onToggle} className={`btn btn-ghost w-full ${collapsed ? '' : 'justify-start!'}`} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <PanelLeftOpen size={16} /> : <><PanelLeftClose size={16} /> Collapse</>}
          </button>
        )}
        <Link to="/settings" onClick={onNavigate} className={`mt-1 flex items-center gap-2.5 rounded-md p-1.5 hover:bg-subtle ${collapsed ? 'justify-center' : ''}`}>
          <Avatar memberId={CURRENT_USER_ID} size={28} />
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium">{name}</span>
              <span className="block truncate text-xs text-muted">{email}</span>
            </span>
          )}
        </Link>
      </div>
    </div>
  )
}
