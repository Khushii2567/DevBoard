import { FolderKanban, LayoutGrid, List, Plus } from 'lucide-react'
import { useState } from 'react'
import { FilterDropdown, SearchBar, Segmented } from '@/components/common/Controls'
import { EmptyState, PageHeader } from '@/components/common/Display'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { PROJECT_STATUS_META } from '@/constants'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { useUIStore } from '@/store/useUIStore'
import { PROJECT_STATUSES, type Project, type ProjectStatus } from '@/types'
import { matchesQuery } from '@/utils/tasks'

type Sort = 'newest' | 'oldest' | 'deadline-asc' | 'deadline-desc'

const sorters: Record<Sort, (a: Project, b: Project) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  'deadline-asc': (a, b) => a.deadline.localeCompare(b.deadline),
  'deadline-desc': (a, b) => b.deadline.localeCompare(a.deadline),
}

export default function ProjectsPage() {
  const { projects, tasks } = useDataStore()
  const view = useSettingsStore((s) => s.projectView)
  const update = useSettingsStore((s) => s.update)
  const openProjectForm = useUIStore((s) => s.openProjectForm)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<ProjectStatus | 'all'>('all')
  const [sort, setSort] = useState<Sort>('newest')

  const visible = projects
    .filter((p) => (status === 'all' || p.status === status) && matchesQuery(query, p.name, p.description))
    .sort(sorters[sort])

  return (
    <>
      <PageHeader
        title="Projects"
        description={`${visible.length} of ${projects.length} projects`}
        actions={<button type="button" className="btn btn-primary" onClick={() => openProjectForm()}><Plus size={14} /> New project</button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBar value={query} onChange={setQuery} placeholder="Search projects" />
        <FilterDropdown
          label="Filter by status"
          value={status}
          onChange={setStatus}
          options={[{ value: 'all', label: 'All statuses' }, ...PROJECT_STATUSES.map((value) => ({ value, label: PROJECT_STATUS_META[value].label }))]}
        />
        <FilterDropdown
          label="Sort projects"
          value={sort}
          onChange={setSort}
          options={[
            { value: 'newest', label: 'Newest first' },
            { value: 'oldest', label: 'Oldest first' },
            { value: 'deadline-asc', label: 'Deadline: soonest' },
            { value: 'deadline-desc', label: 'Deadline: latest' },
          ]}
        />
        <div className="ml-auto">
          <Segmented
            label="Project layout"
            value={view}
            onChange={(projectView) => update({ projectView })}
            options={[
              { value: 'grid', label: <LayoutGrid size={14} />, name: 'Grid view' },
              { value: 'list', label: <List size={14} />, name: 'List view' },
            ]}
          />
        </div>
      </div>
      {visible.length ? (
        <div className={view === 'grid' ? 'grid gap-3 md:grid-cols-2 2xl:grid-cols-3' : 'panel divide-y divide-line'}>
          {visible.map((p) => <ProjectCard key={p.id} project={p} view={view} tasks={tasks.filter((t) => t.projectId === p.id)} />)}
        </div>
      ) : (
        <div className="panel">
          <EmptyState
            icon={FolderKanban}
            title={projects.length ? 'No matching projects' : 'No projects yet'}
            description={projects.length ? 'Try a different search or status.' : 'Create a project to start adding tasks.'}
            action={
              projects.length
                ? <button type="button" className="btn btn-secondary" onClick={() => { setQuery(''); setStatus('all') }}>Clear filters</button>
                : <button type="button" className="btn btn-primary" onClick={() => openProjectForm()}>New project</button>
            }
          />
        </div>
      )}
    </>
  )
}
