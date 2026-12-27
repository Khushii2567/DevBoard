import { Search } from 'lucide-react'
import type { ReactNode } from 'react'

export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative min-w-44 flex-1 sm:max-w-64">
      <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
      <input type="search" className="input pl-8!" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
  )
}

interface FilterDropdownProps<T extends string> {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}

/** A styled native select: keyboard and screen-reader support come built in. */
export function FilterDropdown<T extends string>({ label, value, options, onChange }: FilterDropdownProps<T>) {
  return (
    <select className="input w-auto! max-w-48" aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: ReactNode; name?: string }[]
  onChange: (value: T) => void
}

export function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-md border border-line bg-surface p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          aria-label={o.name}
          onClick={() => onChange(o.value)}
          className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded px-2.5 text-[13px] ${value === o.value ? 'bg-subtle font-medium text-fg' : 'text-muted hover:text-fg'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Field({ label, error, children, className = '' }: { label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-muted">{label}</span>
        {children}
      </label>
      {/* Outside the label so the error doesn't become part of the field's name. */}
      {error && <p role="alert" className="mt-1 text-xs text-danger-fg">{error}</p>}
    </div>
  )
}
