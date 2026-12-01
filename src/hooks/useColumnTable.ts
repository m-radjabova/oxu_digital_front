import { useState } from 'react'
import { getCoreRowModel, getFilteredRowModel, getSortedRowModel, useReactTable, type ColumnFiltersState, type SortingState } from '@tanstack/react-table'

import { buildTableColumns, type TableField } from '../lib/tableColumns'
export type { TableField } from '../lib/tableColumns'

/** Filters and sorting run on the complete result set, before a page is sliced. */
export function useColumnTable<T>(data: T[], fields: TableField<T>[], onChange?: () => void, manual?: { filters: ColumnFiltersState; onFiltersChange: (filters: ColumnFiltersState) => void }) {
  const [filters, setFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const columns = buildTableColumns(fields)
  // TanStack v8 keeps a mutable instance; consumers must not memoize its methods.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data, columns,
    state: { columnFilters: manual?.filters ?? filters, sorting },
    onColumnFiltersChange: (update) => {
      const next = typeof update === 'function' ? update(manual?.filters ?? filters) : update
      if (manual) manual.onFiltersChange(next)
      else setFilters(next)
      onChange?.()
    },
    onSortingChange: (update) => { setSorting(update); onChange?.() },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualFiltering: Boolean(manual),
    manualSorting: Boolean(manual),
    autoResetPageIndex: false,
  })
  return { table, fields, rows: table.getRowModel().rows.map((row) => row.original), manual: Boolean(manual) }
}
