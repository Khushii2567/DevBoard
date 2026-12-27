import { ChevronRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useProjectMap } from '@/hooks'
import { NAV_ITEMS } from './navigation'

export function Breadcrumbs() {
  const [section, id] = useLocation().pathname.split('/').filter(Boolean)
  const projects = useProjectMap()
  const root = NAV_ITEMS.find((n) => n.to === `/${section}`)

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-[13px]">
        <li className={id ? 'hidden text-muted sm:block' : 'truncate font-medium'}>
          {id && root ? <Link to={root.to} className="hover:text-fg">{root.label}</Link> : (root?.label ?? 'Not found')}
        </li>
        {id && (
          <>
            <li aria-hidden className="hidden text-muted sm:block"><ChevronRight size={13} /></li>
            <li aria-current="page" className="truncate font-medium">{projects.get(id)?.name ?? 'Unknown project'}</li>
          </>
        )}
      </ol>
    </nav>
  )
}
