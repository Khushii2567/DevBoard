import { ArrowDown, ArrowUp } from 'lucide-react'
import type { ReactNode } from 'react'

export interface Column<T> {
  id: string
  header: string
  sortable?: boolean
  className?: string
  cell: (row: T) => ReactNode
}

interface DataTableProps<T> {
  caption: string
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  sort: { key: string; direction: 'asc' | 'desc' }
  onSort: (key: string) => void
}

/** The wrapper scrolls sideways so wide tables never break the mobile layout. */
export function DataTable<T>({ caption, columns, rows, rowKey, sort, onSort }: DataTableProps<T>) {
  return (
    <div className="panel overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-[13px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            {columns.map((c) => {
              const active = sort.key === c.id
              const Arrow = sort.direction === 'asc' ? ArrowUp : ArrowDown
              return (
                <th key={c.id} scope="col" className={`px-3 py-2.5 font-medium ${c.className ?? ''}`} aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}>
                  {c.sortable ? (
                    <button type="button" className="inline-flex items-center gap-1 hover:text-fg" onClick={() => onSort(c.id)}>
                      {c.header}
                      {active && <Arrow size={12} aria-hidden />}
                    </button>
                  ) : c.header}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="hover:bg-subtle/60">
              {columns.map((c) => (
                <td key={c.id} className={`px-3 py-2 ${c.className ?? ''}`}>{c.cell(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
