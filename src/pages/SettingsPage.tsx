import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Download, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Avatar } from '@/components/common/Badges'
import { Field, FilterDropdown, Segmented } from '@/components/common/Controls'
import { PageHeader, Panel } from '@/components/common/Display'
import { priorityOptions } from '@/components/tasks/TaskControls'
import { CURRENT_USER_ID, PROJECT_COLORS } from '@/constants'
import { useDataStore } from '@/store/useDataStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { useUIStore } from '@/store/useUIStore'
import type { Theme } from '@/types'
import { todayKey } from '@/utils/date'
import { profileSchema, type ProfileFormValues } from '@/utils/schemas'

function Row({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div><p className="text-[13px] font-medium">{label}</p><p className="text-xs text-muted">{hint}</p></div>
      {children}
    </div>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-5 w-9 rounded-full transition-colors ${checked ? 'bg-accent-strong' : 'bg-line-strong'}`}>
      <span className={`absolute left-0.5 top-0.5 size-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-4' : ''}`} />
    </button>
  )
}

export default function SettingsPage() {
  const settings = useSettingsStore()
  const { update } = settings
  const resetDemoData = useDataStore((s) => s.resetDemoData)
  const askConfirm = useUIStore((s) => s.askConfirm)

  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: { name: settings.name, email: settings.email, workspaceName: settings.workspaceName },
  })

  const saveProfile = (values: ProfileFormValues) => {
    update(values)
    reset(values)
    toast.success('Profile saved')
  }

  const exportData = () => {
    const { projects, tasks, activities } = useDataStore.getState()
    const url = URL.createObjectURL(new Blob([JSON.stringify({ projects, tasks, activities }, null, 2)], { type: 'application/json' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: `devboard-${todayKey()}.json` })
    link.click()
    URL.revokeObjectURL(url)
    toast.success('Export downloaded')
  }

  const confirmReset = () =>
    askConfirm({
      title: 'Reset demo data?',
      message: 'All projects, tasks and activity will be replaced with the original sample data. Settings are kept.',
      confirmLabel: 'Reset data',
      onConfirm: () => {
        resetDemoData()
        toast.success('Demo data restored')
      },
    })

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Settings" description="Preferences are saved in this browser." />
      <div className="space-y-4">
        <Panel title="Profile">
          <form onSubmit={handleSubmit(saveProfile)} noValidate className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" error={errors.name?.message}><input className="input" autoComplete="name" {...register('name')} /></Field>
            <Field label="Email" error={errors.email?.message}><input type="email" className="input" autoComplete="email" {...register('email')} /></Field>
            <Field label="Workspace name" error={errors.workspaceName?.message}><input className="input" {...register('workspaceName')} /></Field>
            <div className="flex items-end justify-end"><button type="submit" className="btn btn-primary" disabled={!isDirty}>Save profile</button></div>
          </form>
          <fieldset className="mt-4 border-t border-line pt-4">
            <legend className="sr-only">Avatar colour</legend>
            <div className="flex flex-wrap items-center gap-2">
              <Avatar memberId={CURRENT_USER_ID} size={40} />
              <span className="mx-2 text-xs text-muted">Avatar colour</span>
              {PROJECT_COLORS.map((c) => (
                <button key={c} type="button" aria-label={`Avatar colour ${c}`} aria-pressed={settings.avatarColor === c} onClick={() => update({ avatarColor: c })}
                  className="flex size-6 items-center justify-center rounded-full" style={{ background: c }}>
                  {settings.avatarColor === c && <Check size={13} className="text-white" />}
                </button>
              ))}
            </div>
          </fieldset>
        </Panel>

        <Panel title="Appearance and workspace">
          <div className="divide-y divide-line">
            <Row label="Theme" hint="“System” follows your device.">
              <Segmented<Theme> label="Theme" value={settings.theme} onChange={(theme) => update({ theme })}
                options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }]} />
            </Row>
            <Row label="Default task priority" hint="Pre-selected for new tasks.">
              <FilterDropdown label="Default task priority" value={settings.defaultPriority} options={priorityOptions} onChange={(defaultPriority) => update({ defaultPriority })} />
            </Row>
            <Row label="Week starts on" hint="Used by the calendar.">
              <FilterDropdown label="Week starts on" value={String(settings.weekStartsOn)} onChange={(v) => update({ weekStartsOn: v === '0' ? 0 : 1 })}
                options={[{ value: '1', label: 'Monday' }, { value: '0', label: 'Sunday' }]} />
            </Row>
            <Row label="Compact sidebar" hint="Show icons only on desktop.">
              <Toggle label="Compact sidebar" checked={settings.sidebarCollapsed} onChange={(sidebarCollapsed) => update({ sidebarCollapsed })} />
            </Row>
          </div>
        </Panel>

        <Panel title="Notifications">
          <div className="divide-y divide-line">
            <Row label="Action confirmations" hint="Toast after creating, editing or deleting. Errors always show.">
              <Toggle label="Action confirmations" checked={settings.actionToasts} onChange={(actionToasts) => update({ actionToasts })} />
            </Row>
            <Row label="Deadline reminder" hint="Summary of your due and overdue tasks when the app opens.">
              <Toggle label="Deadline reminder" checked={settings.deadlineReminders} onChange={(deadlineReminders) => update({ deadlineReminders })} />
            </Row>
          </div>
        </Panel>

        <Panel title="Data">
          <div className="divide-y divide-line">
            <Row label="Export data" hint="Download projects and tasks as JSON.">
              <button type="button" className="btn btn-secondary" onClick={exportData}><Download size={14} /> Export</button>
            </Row>
            <Row label="Reset demo data" hint="Restore the original sample workspace.">
              <button type="button" className="btn btn-secondary text-danger-fg!" onClick={confirmReset}><RotateCcw size={14} /> Reset</button>
            </Row>
          </div>
        </Panel>
      </div>
    </div>
  )
}
