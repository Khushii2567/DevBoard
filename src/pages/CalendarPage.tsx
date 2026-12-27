import { addMonths, addWeeks, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, isToday, startOfMonth, startOfWeek } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { Segmented } from '@/components/common/Controls'
import { PageHeader, Panel } from '@/components/common/Display'
import { useMediaQuery, useProjectMap } from '@/hooks'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { useUIStore } from '@/store/useUIStore'
import type { Task } from '@/types'
import { todayKey, toDateKey, parseDate } from '@/utils/date'
import { isDone } from '@/utils/tasks'

type Mode = 'month' | 'week'
interface CalendarEvent { task: Task; type: 'due' | 'scheduled' }

function eventsOn(tasks: Task[], key: string): CalendarEvent[] {
  return [
    ...tasks.filter((t) => t.dueDate === key).map((task) => ({ task, type: 'due' as const })),
    ...tasks.filter((t) => t.scheduledDate === key && t.dueDate !== key).map((task) => ({ task, type: 'scheduled' as const })),
  ]
}

function EventChip({ event, wrap }: { event: CalendarEvent; wrap: boolean }) {
  const viewTask = useUIStore((s) => s.viewTask)
  const color = useProjectMap().get(event.task.projectId)?.color
  const { task, type } = event
  return (
    <button
      type="button"
      onClick={() => viewTask(task.id)}
      title={`${type === 'due' ? 'Due' : 'Scheduled'}: ${task.title}`}
      className={`block w-full rounded border-l-2 px-1.5 py-0.5 text-left text-[11px] hover:brightness-95 ${wrap ? 'break-words' : 'truncate'} ${type === 'due' ? 'bg-subtle' : 'border-dashed bg-transparent text-muted'} ${isDone(task) ? 'line-through opacity-60' : ''}`}
      style={{ borderLeftColor: color }}
    >
      {task.title}
    </button>
  )
}

export default function CalendarPage() {
  const tasks = useDataStore((s) => s.tasks)
  const weekStartsOn = useSettingsStore((s) => s.weekStartsOn)
  const openTaskForm = useUIStore((s) => s.openTaskForm)
  const isWide = useMediaQuery('(min-width: 768px)')
  const [mode, setMode] = useState<Mode>('month')
  const [cursor, setCursor] = useState(() => new Date())
  const [selected, setSelected] = useState(todayKey)

  const options = { weekStartsOn }
  const days = eachDayOfInterval(
    mode === 'month'
      ? { start: startOfWeek(startOfMonth(cursor), options), end: endOfWeek(endOfMonth(cursor), options) }
      : { start: startOfWeek(cursor, options), end: endOfWeek(cursor, options) },
  )
  const title = mode === 'month' ? format(cursor, 'MMMM yyyy') : `${format(days[0], 'd MMM')} – ${format(days[6], 'd MMM yyyy')}`
  const step = (direction: 1 | -1) => setCursor((d) => (mode === 'month' ? addMonths(d, direction) : addWeeks(d, direction)))
  const create = (key: string) => openTaskForm({ defaults: { dueDate: key } })
  const selectedDate = parseDate(selected) ?? new Date()
  const agenda = eventsOn(tasks, selected)

  return (
    <>
      <PageHeader
        title="Calendar"
        description={isWide ? 'Click a day to add a task due then. Solid = deadline, dashed = scheduled.' : 'Tap a day to see its tasks.'}
        actions={
          <Segmented<Mode> label="Calendar view" value={mode} onChange={setMode} options={[{ value: 'month', label: 'Month' }, { value: 'week', label: 'Week' }]} />
        }
      />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-secondary btn-icon" aria-label={`Previous ${mode}`} onClick={() => step(-1)}><ChevronLeft size={15} /></button>
        <button type="button" className="btn btn-secondary btn-icon" aria-label={`Next ${mode}`} onClick={() => step(1)}><ChevronRight size={15} /></button>
        <button type="button" className="btn btn-secondary" onClick={() => { setCursor(new Date()); setSelected(todayKey()) }}>Today</button>
        <h2 className="ml-1 text-[15px] font-semibold" aria-live="polite">{title}</h2>
      </div>

      <div className="panel overflow-hidden">
        <div className="grid grid-cols-7 border-b border-line text-center text-xs text-muted">
          {days.slice(0, 7).map((d) => <div key={d.toISOString()} className="py-2">{format(d, 'EEE')}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-px bg-line">
          {days.map((day) => {
            const key = toDateKey(day)
            const events = eventsOn(tasks, key)
            const outside = mode === 'month' && !isSameMonth(day, cursor)
            const shown = mode === 'month' ? events.slice(0, 3) : events
            return (
              <div key={key} data-date={key} className={`relative min-w-0 p-1 ${mode === 'week' ? 'md:min-h-80' : 'min-h-14 md:min-h-28'} ${outside ? 'bg-bg text-muted' : 'bg-surface'} ${!isWide && selected === key ? 'ring-2 ring-inset ring-accent' : ''}`}>
                {/* Full-cell button behind the events, so empty space is clickable too. */}
                <button
                  type="button"
                  className="absolute inset-0 hover:bg-subtle/60"
                  aria-label={`${isWide ? 'Add task on' : 'Show'} ${format(day, 'd MMMM yyyy')}${events.length ? `, ${events.length} tasks` : ''}`}
                  onClick={() => (isWide ? create(key) : setSelected(key))}
                />
                <span className={`pointer-events-none relative inline-flex size-6 items-center justify-center rounded-full text-xs ${isToday(day) ? 'bg-accent-strong font-semibold text-white' : ''}`}>
                  {format(day, 'd')}
                </span>
                {isWide ? (
                  <div className="relative mt-1 space-y-1">
                    {shown.map((e) => <EventChip key={e.task.id + e.type} event={e} wrap={mode === 'week'} />)}
                    {events.length > shown.length && (
                      <button type="button" className="px-1.5 text-[11px] text-muted hover:text-fg" onClick={() => { setMode('week'); setCursor(day) }}>
                        +{events.length - shown.length} more
                      </button>
                    )}
                  </div>
                ) : events.length > 0 && (
                  <span className="pointer-events-none relative mt-1 flex justify-center gap-0.5" aria-hidden>
                    {events.slice(0, 3).map((e) => <span key={e.task.id + e.type} className="size-1.5 rounded-full bg-accent" />)}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {!isWide && (
        <div className="mt-4">
          <Panel title={format(selectedDate, 'EEEE, d MMMM')} action={<button type="button" className="btn btn-secondary" onClick={() => create(selected)}><Plus size={14} /> Add</button>}>
            {agenda.length ? (
              <div className="space-y-1.5">{agenda.map((e) => <EventChip key={e.task.id + e.type} event={e} wrap />)}</div>
            ) : <p className="text-muted">Nothing on this day.</p>}
          </Panel>
        </div>
      )}
    </>
  )
}
