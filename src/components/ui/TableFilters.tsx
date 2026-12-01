import { useEffect, useRef, useState } from 'react'
import type { Table } from '@tanstack/react-table'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import type { TableField } from '../../hooks/useColumnTable'
import { useDebounce } from '../../hooks/useDebounce'

const fieldClass =
  'h-[38px] w-full min-w-0 rounded-[9px] border border-slate-200 bg-slate-50 px-2.5 text-xs text-slate-800 outline-none transition focus:border-brand-400 focus:ring-3 focus:ring-brand-100/70'

function TextFilter<T>({ table, id, label }: { table: Table<T>; id: string; label: string }) {
  const current = String(table.getColumn(id)?.getFilterValue() ?? '')
  // Keyed by the committed value only on reset; typing remains immediate.
  const [input, setInput] = useState(current)
  const submitted = useRef(current)
  useEffect(() => {
    if (current !== submitted.current) {
      submitted.current = current
      // Synchronize explicit resets from the page's server filters.
      setInput(current)
    }
  }, [current])
  const value = useDebounce(input)
  useEffect(() => {
    const column = table.getColumn(id)
    if (String(column?.getFilterValue() ?? '') !== value) { submitted.current = value; column?.setFilterValue(value || undefined) }
  }, [value, table, id])
  return <input className={fieldClass} aria-label={`${label} bo‘yicha qidirish`} placeholder={`${label}...`} value={input} onChange={(e) => setInput(e.target.value)} />
}

function NumberFilter<T>({ table, id, label }: { table: Table<T>; id: string; label: string }) {
  const [range, setRange] = useState(['', ''])
  const debounced = useDebounce(range.join('|'))
  useEffect(() => {
    const [from, to] = debounced.split('|')
    const column = table.getColumn(id)
    const next = from || to ? [from ? Number(from) : undefined, to ? Number(to) : undefined] : undefined
    if (JSON.stringify(column?.getFilterValue()) !== JSON.stringify(next)) column?.setFilterValue(next)
  }, [debounced, table, id])
  return (
    <div className="flex min-w-0 gap-1.5">
      {range.map((value, index) => (
        <input
          key={index}
          type="number"
          className={`${fieldClass} flex-1`}
          aria-label={`${label}: ${index === 0 ? 'dan' : 'gacha'}`}
          placeholder={index === 0 ? 'Dan' : 'Gacha'}
          value={value}
          onChange={(e) => setRange((current) => current.map((item, i) => i === index ? e.target.value : item))}
        />
      ))}
    </div>
  )
}

export default function TableFilters<T>({ model }: { model: { table: Table<T>; fields: TableField<T>[]; manual?: boolean } }) {
  const { table, fields, manual } = model
  const [reset, setReset] = useState(0)
  const active = table.getState().columnFilters.length > 0 || table.getState().sorting.length > 0
  return (
    <details className="group min-w-0 border-b border-slate-200 bg-surface text-left print:hidden" aria-label="Jadval ustunlari bo‘yicha filtrlar">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-xs font-semibold text-slate-600 sm:px-4 [&::-webkit-details-marker]:hidden">
        <span>
          Qo‘shimcha filtrlar{' '}
          {active && (
            <b className="ml-1 inline-grid h-[19px] min-w-[19px] place-items-center rounded-md bg-brand-100 px-1 text-[10px] text-brand-700">
              {table.getState().columnFilters.length || '✓'}
            </b>
          )}
        </span>
        <KeyboardArrowDownRoundedIcon
          sx={{ fontSize: 18 }}
          aria-hidden="true"
          className="text-slate-400 transition-transform duration-150 group-open:rotate-180"
        />
      </summary>
      <div className="grid grid-cols-2 gap-3 px-3 pt-1 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))] sm:px-4">
        {fields.map((field) => (
          <label key={field.id} className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">{field.label}</span>
            {field.kind === 'select' ? (
              <select
                className={fieldClass}
                aria-label={`${field.label} bo‘yicha filtrlash`}
                value={String(table.getColumn(field.id)?.getFilterValue() ?? '')}
                onChange={(e) => table.getColumn(field.id)?.setFilterValue(e.target.value || undefined)}
              >
                <option value="">Barchasi</option>
                {(field.options ?? [...new Set(table.options.data.map(field.value).map(String))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'uz')).map((value) => ({ value, label: value }))).map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            ) : field.kind === 'number' ? (
              <NumberFilter key={reset} table={table} id={field.id} label={field.label} />
            ) : (
              <TextFilter key={reset} table={table} id={field.id} label={field.label} />
            )}
          </label>
        ))}
        {!manual && (
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500">Saralash</span>
            <select
              className={fieldClass}
              aria-label="Jadvalni saralash"
              value={table.getState().sorting[0] ? `${table.getState().sorting[0].id}:${table.getState().sorting[0].desc ? 'desc' : 'asc'}` : ''}
              onChange={(e) => { const [id, order] = e.target.value.split(':'); table.setSorting(id ? [{ id, desc: order === 'desc' }] : []) }}
            >
              <option value="">Asl tartib</option>
              {fields.flatMap((field) => [
                <option key={`${field.id}:asc`} value={`${field.id}:asc`}>{field.label} ↑</option>,
                <option key={`${field.id}:desc`} value={`${field.id}:desc`}>{field.label} ↓</option>,
              ])}
            </select>
          </label>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3 px-3 pb-2.5 sm:items-center sm:px-4 sm:pb-3">
        <small className="text-[10px] text-slate-400">
          {manual ? 'Filtrlar barcha natijalar bo‘yicha serverda ishlaydi' : `${table.getFilteredRowModel().rows.length} / ${table.options.data.length} ta natija`}
        </small>
        <button
          type="button"
          className="text-[11px] font-semibold text-brand-600 disabled:opacity-35"
          disabled={!active}
          onClick={() => { table.resetColumnFilters(); table.resetSorting(); setReset((value) => value + 1) }}
        >
          Filtrlarni tozalash
        </button>
      </div>
    </details>
  )
}
