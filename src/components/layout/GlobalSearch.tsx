import { FolderKanban, SquareCheck } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '@/components/common/Modal'
import { useDataStore } from '@/store/useDataStore'
import { useUIStore } from '@/store/useUIStore'
import { matchesQuery } from '@/utils/tasks'

export function GlobalSearch() {
  const open = useUIStore((s) => s.searchOpen)
  return open ? <SearchPalette /> : null
}

function SearchPalette() {
  const { projects, tasks } = useDataStore()
  const setOpen = useUIStore((s) => s.setSearchOpen)
  const viewTask = useUIStore((s) => s.viewTask)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const close = () => setOpen(false)

  const results = [
    ...projects
      .filter((p) => matchesQuery(query, p.name, p.description))
      .slice(0, 5)
      .map((p) => ({ id: p.id, title: p.name, kind: 'Project', icon: FolderKanban, run: () => navigate(`/projects/${p.id}`) })),
    ...tasks
      .filter((t) => matchesQuery(query, t.title, t.description, t.tags.join(' ')))
      .slice(0, 8)
      .map((t) => ({ id: t.id, title: t.title, kind: 'Task', icon: SquareCheck, run: () => viewTask(t.id) })),
  ]

  const select = (index: number) => {
    const result = results[index]
    if (!result) return
    close()
    result.run()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (i + step + results.length) % Math.max(results.length, 1))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      select(active)
    }
  }

  return (
    <Modal title="Search projects and tasks" onClose={close}>
      <input
        className="input"
        autoFocus
        role="combobox"
        aria-expanded
        aria-controls="search-results"
        aria-activedescendant={results[active] ? `result-${results[active].id}` : undefined}
        aria-label="Search"
        placeholder="Type to search…"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActive(0) }}
        onKeyDown={onKeyDown}
      />
      <ul id="search-results" role="listbox" className="mt-2 max-h-[55dvh] overflow-y-auto">
        {results.map(({ id, title, kind, icon: Icon }, index) => (
          <li
            key={id}
            id={`result-${id}`}
            role="option"
            aria-selected={index === active}
            className={`flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 ${index === active ? 'bg-subtle' : ''}`}
            onMouseMove={() => setActive(index)}
            onClick={() => select(index)}
          >
            <Icon size={14} className="shrink-0 text-muted" aria-hidden />
            <span className="min-w-0 flex-1 truncate">{title}</span>
            <span className="text-xs text-muted">{kind}</span>
          </li>
        ))}
        {!results.length && <li className="py-6 text-center text-muted">No matches for “{query}”.</li>}
      </ul>
    </Modal>
  )
}
