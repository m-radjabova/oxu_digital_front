import type { SelectHTMLAttributes } from 'react'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'

export default function PageSizeSelect({ children, className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative inline-flex h-[38px] w-[88px] shrink-0 items-center align-middle text-slate-700">
      <select
        aria-label="Sahifadagi yozuvlar soni"
        {...props}
        className={`block size-full cursor-pointer appearance-none rounded-panel border border-slate-300 bg-surface pl-3.5 pr-8 text-[13px] font-semibold text-slate-700 shadow-xs transition-[border-color,box-shadow] duration-150 hover:enabled:border-slate-400 focus-visible:border-focus-ring focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none [&_option]:bg-surface [&_option]:text-slate-900 ${className}`}
      >
        {children}
      </select>
      <KeyboardArrowDownRoundedIcon
        sx={{ fontSize: 18 }}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500"
        aria-hidden="true"
      />
    </span>
  )
}
