import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FilterDropdown, SearchBar } from '@/components/common/Controls'
import { PageHeader } from '@/components/common/Display'
import { KanbanBoard } from '@/components/kanban/KanbanBoard'
import { priorityOptions } from '@/components/tasks/TaskControls'
import { useMembers } from '@/hooks'
import { useDataStore } from '@/store/useDataStore'
import { useUIStore } from '@/store/useUIStore'
import { matchesQuery } from '@/utils/tasks'

export default function BoardPage() {
  const { tasks, projects } = useDataStore()
  const members = useMembers()
  const openTaskForm = useUIStore((s) => s.openTaskForm)
  const [query, setQuery] = useState('')
  const [priority, setPriority] = useState('all')
  const [assignee, setAssignee] = useState('all')
  // The project filter lives in the URL so it can be linked to and survives refresh.
  const [params, setParams] = useSearchParams()
  const projectId = projects.some((p) => p.id === params.get('project')) ? params.get('project')! : 'all'

  const visible = tasks.filter(
    (t) =>
      (projectId === 'all' || t.projectId === projectId) &&
      (priority === 'all' || t.priority === priority) &&
      (assignee === 'all' || t.assignee === assignee) &&
      matchesQuery(query, t.title, t.description, t.tags.join(' ')),
  )
  const filtered = query !== '' || priority !== 'all' || assignee !== 'all' || projectId !== 'all'

  return (
    <>
      <PageHeader
        title="Board"
        description={`${visible.length} tasks. Drag a card to change its status.`}
        actions={<button type="button" className="btn btn-primary" onClick={() => openTaskForm({ defaults: { projectId: projectId === 'all' ? undefined : projectId } })}><Plus size={14} /> New task</button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBar value={query} onChange={setQuery} placeholder="Search tasks" />
        <FilterDropdown label="Filter by project" value={projectId} onChange={(id) => setParams(id === 'all' ? {} : { project: id }, { replace: true })}
          options={[{ value: 'all', label: 'All projects' }, ...projects.map((p) => ({ value: p.id, label: p.name }))]} />
        <FilterDropdown label="Filter by priority" value={priority} onChange={setPriority} options={[{ value: 'all', label: 'All priorities' }, ...priorityOptions]} />
        <FilterDropdown label="Filter by assignee" value={assignee} onChange={setAssignee}
          options={[{ value: 'all', label: 'All assignees' }, ...members.map((m) => ({ value: m.id, label: m.name })), { value: '', label: 'Unassigned' }]} />
        {filtered && (
          <button type="button" className="btn btn-ghost" onClick={() => { setQuery(''); setPriority('all'); setAssignee('all'); setParams({}, { replace: true }) }}>Clear</button>
        )}
      </div>
      <KanbanBoard tasks={visible} projectId={projectId === 'all' ? undefined : projectId} />
    </>
  )
}
