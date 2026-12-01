import { useState } from 'react'
import { Link } from 'react-router-dom'
import CompareArrowsRoundedIcon from '@mui/icons-material/CompareArrowsRounded'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'

type Alert = { subject: string; group: string; hours: number; maximum: number }

export default function GroupProgressNotice({ items }: { items: Alert[] }) {
  const [expanded, setExpanded] = useState(false)
  const sorted = [...items].sort((a, b) => (b.maximum - b.hours) - (a.maximum - a.hours))
  if (!items.length) return null
  const subjectCount = new Set(items.map(item => item.subject)).size
  return <section aria-label="Guruhlarning dars soatlari taqqoslanishi" className="overflow-hidden rounded-2xl border border-amber-200/70 bg-surface shadow-card">
    <div className="flex flex-wrap items-center gap-3 p-4 sm:px-5">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600"><CompareArrowsRoundedIcon /></span>
      <div className="min-w-0 flex-1"><h2 className="text-sm font-bold text-slate-800">Guruhlar bo‘yicha soatlar farqi</h2><p className="mt-1 text-xs leading-5 text-slate-500">{subjectCount} ta fan bo‘yicha {items.length} ta guruh–fan yozuvida jadval soatlari kamroq.</p></div>
      <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">Eng katta farq: {Math.max(...items.map(item => item.maximum - item.hours))} soat</span>
      <button type="button" aria-expanded={expanded} aria-controls="group-progress-details" onClick={() => setExpanded(!expanded)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-400">{expanded ? 'Yopish' : 'Tafsilotlar'}<KeyboardArrowDownRoundedIcon className={`transition-transform ${expanded ? 'rotate-180' : ''}`} sx={{ fontSize: 18 }} /></button>
    </div>
    {expanded && <div id="group-progress-details" className="border-t border-slate-100">
      <p className="px-5 py-3 text-xs leading-5 text-slate-500">Bugungacha jadvalga qo‘yilgan soatlar bir fan doirasida solishtiriladi. Taqqoslash mezoni — shu fanda eng ko‘p soat o‘tilgan guruh.</p>
      <div className="max-h-80 overflow-auto"><table className="w-full min-w-[560px] text-left text-xs"><thead className="sticky top-0 bg-slate-50 text-slate-500"><tr><th className="px-5 py-3 font-semibold">Guruh</th><th className="px-4 py-3 font-semibold">Fan</th><th className="px-4 py-3 text-right font-semibold">O‘tilgan</th><th className="px-4 py-3 text-right font-semibold">Eng ko‘p</th><th className="px-5 py-3 text-right font-semibold">Farq</th></tr></thead><tbody className="divide-y divide-slate-100">{sorted.map(item => <tr key={`${item.subject}-${item.group}`} className="transition hover:bg-slate-50"><td className="whitespace-nowrap px-5 py-3 font-semibold text-slate-700">{item.group}</td><td className="px-4 py-3 text-slate-600">{item.subject}</td><td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700">{item.hours} soat</td><td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-500">{item.maximum} soat</td><td className="px-5 py-3 text-right"><span className="inline-block whitespace-nowrap rounded-md bg-amber-50 px-2 py-1 font-semibold tabular-nums text-amber-700">{item.maximum - item.hours} soat kam</span></td></tr>)}</tbody></table></div>
      <div className="flex justify-end border-t border-slate-100 px-5 py-3"><Link to="/admin/academic-load" className="inline-flex items-center gap-2 text-xs font-semibold text-brand-600">O‘quv yuklamasini ko‘rish<ArrowForwardRoundedIcon sx={{ fontSize: 16 }} /></Link></div>
    </div>}
  </section>
}
