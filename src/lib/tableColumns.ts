import type { ColumnDef } from '@tanstack/react-table'

export interface TableField<T> {
  id: string
  label: string
  value: (row: T) => string | number
  kind?: 'text' | 'select' | 'number'
  options?: { value: string; label: string }[]
}

export function buildTableColumns<T>(fields: TableField<T>[]): ColumnDef<T>[] {
  return fields.map((field) => ({
    id: field.id,
    header: field.label,
    accessorFn: field.value,
    filterFn: field.kind === 'select' ? 'equalsString' : field.kind === 'number' ? 'inNumberRange' : 'includesString',
  }))
}
