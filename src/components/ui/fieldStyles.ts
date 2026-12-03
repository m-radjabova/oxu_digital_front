const FIELD_BASE =
  'oxu-field block w-full rounded-control border border-slate-200 bg-surface px-4 text-sm text-slate-900 transition-[border-color,box-shadow] duration-150 placeholder:text-slate-500 hover:enabled:border-slate-400 focus:border-focus-ring focus:outline-2 focus:outline-offset-1 focus:outline-focus-ring disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500'

export const inputBase = FIELD_BASE
export const inputClass = `mt-2 ${FIELD_BASE} h-12`
export const selectClass = `mt-2 ${FIELD_BASE} h-12 cursor-pointer pr-4 [&_option]:bg-surface [&_option]:text-slate-900`
export const textareaClass = `mt-2 ${FIELD_BASE} min-h-24 resize-y py-3`
