import { Link } from 'react-router-dom'
import GavelOutlinedIcon from '@mui/icons-material/GavelOutlined'
import SalaryPenalties from '../../components/SalaryPenalties'
import SalaryPeriodNotice from '../../components/SalaryPeriodNotice'
import useCurrentSalaryMonth from '../../hooks/useCurrentSalaryMonth'
import { useEffect, useState, type ReactNode } from 'react'
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import CoPresentOutlinedIcon from '@mui/icons-material/CoPresentOutlined'
import { bonusKinds as kinds, type BonusKey } from '../../utils/bonusKinds'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import FunctionsRoundedIcon from '@mui/icons-material/FunctionsRounded'
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { inputBase } from '../../components/ui/fieldStyles'
import PageHeading from '../../components/PageHeading'
import { Skeleton } from '../../components/ui/Skeleton'
import { subscribeToRealtime } from '../../lib/realtime'
import { api } from '../../lib/api'

type Calculation = {
  base: number
  hours: number
  bonus: number
  total: number
  penalty?: { count: number; percent: number; amount: number }
  items: Partial<Record<BonusKey, { percent: number; amount: number }>>
}
type Salary = {
  penalties?: { id: string; percent?: number; reason: string; note?: string; createdAt: string }[]
  history?: boolean
  capturedAt?: string
  calculation: Calculation | null
  position: { label: string; salary: number; hours: number; tariffShare?: number } | null
  employmentShare: number | null
  articles: { id: string; documentName: string; reviewedAt: string }[]
  lessons: { id: string; subject: string; kind: string; hasSocial: boolean }[]
}


const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr']

const money = (value: number) =>
  `${value.toLocaleString('en-US', { maximumFractionDigits: 2 }).replaceAll(',', ' ')} so‘m`
const amountOnly = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 2 }).replaceAll(',', ' ')
const number = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 2 }).replaceAll(',', ' ')
const percent = (value: number) => `${Number(value.toFixed(2))}%`
const lessonKind = (kind: string) => (kind === 'open' ? 'Ochiq dars' : kind === 'offsite' ? 'Sayyor dars' : 'Binar dars')
const formatDate = (value: string) =>
  new Intl.DateTimeFormat('uz-UZ', { timeZone: 'Asia/Tashkent', day: 'numeric', month: '2-digit', year: 'numeric' }).format(new Date(value))


const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400'



function shiftMonth(value: string, delta: number) {
  const [year, month] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1 + delta, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

function monthLabel(value: string) {
  const [year, month] = value.split('-').map(Number)
  return `${MONTHS[month - 1] ?? ''} ${year}`
}

export default function SalaryPage({ view = 'salary' }: { view?: 'salary' | 'penalties' }) {
  const { current: thisMonth, month, setMonth } = useCurrentSalaryMonth()
  const [result, setResult] = useState<{ key: string; salary: Salary | null; error: string } | null>(null)
  const [previous, setPrevious] = useState<{ key: string; salary: Salary | null } | null>(null)
  const [revision, setRevision] = useState(0)

  useEffect(
    () =>
      subscribeToRealtime((event) => {
        if (event.type === 'employment:changed' || event.type === 'salary:changed' || event.type === 'reconnected') setRevision((v) => v + 1)
      }),
    [],
  )

  const requestKey = `${month}:${revision}`
  const salary = result?.key === requestKey ? result.salary : null
  const error = result?.key === requestKey ? result.error : ''

  useEffect(() => {
    if (!month) return
    const controller = new AbortController()
    api<Salary>(`/research/my-article-bonus?month=${encodeURIComponent(month)}`, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key: requestKey, salary: data, error: '' })
      })
      .catch((e) => {
        if (!controller.signal.aborted) setResult({ key: requestKey, salary: null, error: (e as Error).message })
      })
    return () => controller.abort()
  }, [month, requestKey])

  useEffect(() => {
    if (!month) return
    const previousMonth = shiftMonth(month, -1)
    const previousKey = `${previousMonth}:${revision}`
    const controller = new AbortController()
    api<Salary>(`/research/my-article-bonus?month=${encodeURIComponent(previousMonth)}`, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setPrevious({ key: previousKey, salary: data }) })
      .catch(() => { if (!controller.signal.aborted) setPrevious({ key: previousKey, salary: null }) })
    return () => controller.abort()
  }, [month, revision])

  const monthControl = <MonthPicker value={month} max={thisMonth} onChange={setMonth} />

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-4 px-3 pb-6 sm:px-4 lg:px-5">
      <PageHeading eyebrow="O‘qituvchi kabineti" title={view === 'penalties' ? 'Mening jarimalarim' : 'Maosh va ustamalar'} description={view === 'penalties' ? 'Oy bo‘yicha ushlanmalar, jarima bandlari va ilmiy bo‘lim izohlari.' : 'Bazaviy maosh, tasdiqlangan ustamalar va jami oylik hisobi.'} icon={view === 'penalties' ? <GavelOutlinedIcon /> : <PaymentsOutlinedIcon />} action={monthControl} />
      <nav aria-label="Maosh bo‘limlari" className="flex gap-1 border-b border-slate-200 pb-3">{[{ key: 'salary', label: 'Maosh va ustamalar' }, { key: 'penalties', label: 'Jarimalar' }].map(item => <Link key={item.key} to={`../${item.key}`} aria-current={view === item.key ? 'page' : undefined} className={`inline-flex min-h-11 items-center rounded-control px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-focus-ring ${view === item.key ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-50'}`}>{item.label}</Link>)}</nav>

      {month < thisMonth && <SalaryPeriodNotice month={month} historical capturedAt={salary?.capturedAt} />}


      {error ? (
        <ErrorState message={error} onRetry={() => setRevision((v) => v + 1)} />
      ) : !salary ? (
        <LoadingState />
      ) : view === 'penalties' ? (
        <SalaryPenalties items={salary.penalties} base={salary.calculation?.base} />
      ) : !salary.calculation || !salary.position ? (
        <EmptyState />
      ) : (
        <SalaryContent salary={salary} previous={previous?.key === `${shiftMonth(month, -1)}:${revision}` ? previous.salary : null} calculation={salary.calculation} position={salary.position} month={month} />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Oy tanlash                                                          */
/* ------------------------------------------------------------------ */

function MonthPicker({ value, max, onChange }: { value: string; max: string; onChange: (value: string) => void }) {
  const atMax = value >= max
  const arrow = `grid size-11 shrink-0 place-items-center rounded-control border border-slate-200 bg-surface text-slate-600 transition-colors hover:bg-surface-muted hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-surface ${focusRing}`

  return (
    <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto">
      <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:flex-none">
        <button type="button" className={arrow} aria-label="Oldingi oy" onClick={() => onChange(shiftMonth(value, -1))}>
          <ChevronLeftRoundedIcon sx={{ fontSize: 20 }} />
        </button>
        <input
          aria-label="Hisob oyini tanlang"
          className={`${inputBase} h-11 min-w-0 flex-1 text-center tabular-nums sm:w-40 sm:flex-none`}
          type="month"
          min="2000-01"
          max={max}
          value={value}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value > max ? max : e.target.value)
          }}
        />
        <button type="button" className={arrow} aria-label="Keyingi oy" disabled={atMax} onClick={() => onChange(shiftMonth(value, 1))}>
          <ChevronRightRoundedIcon sx={{ fontSize: 20 }} />
        </button>
      </div>
      {!atMax && (
        <Button variant="secondary" size="sm" onClick={() => onChange(max)}>
          Joriy oy
        </Button>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Holatlar                                                            */
/* ------------------------------------------------------------------ */

function Panel({ children, className = '', ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={`min-w-0 overflow-hidden rounded-panel border border-slate-200 bg-surface shadow-card ${className}`} {...rest}>
      {children}
    </section>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Panel role="alert" className="flex flex-col items-center gap-3 px-5 py-10 text-center">
      <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-rose-50 text-rose-600 ring-1 ring-rose-100">
        <ErrorOutlineRoundedIcon sx={{ fontSize: 22 }} />
      </span>
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Oylik ma’lumotlari yuklanmadi</h2>
        <p className="mt-1 max-w-md text-sm text-slate-500">{message}</p>
      </div>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Qayta urinish
      </Button>
    </Panel>
  )
}

function EmptyState() {
  return (
    <Panel className="flex flex-col items-center gap-3 px-5 py-10 text-center">
      <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-amber-50 text-amber-600 ring-1 ring-amber-100">
        <PaymentsOutlinedIcon sx={{ fontSize: 22 }} />
      </span>
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Oylikni hisoblab bo‘lmadi</h2>
        <p className="mt-1 max-w-md text-sm leading-6 text-slate-500">
          Lavozimingiz yoki ish hissangiz hali kiritilmagan. Ularni kiritish uchun administratorga murojaat qiling.
        </p>
      </div>
    </Panel>
  )
}

function LoadingState() {
  return (
    <div role="status" aria-label="Oylik ma’lumotlari yuklanmoqda" className="space-y-4">
      <Panel className="grid gap-6 p-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-64 max-w-full" />
          <Skeleton className="h-2.5 w-full rounded-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </Panel>
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-36 rounded-panel" />
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Asosiy kontent                                                      */
/* ------------------------------------------------------------------ */

function SalaryContent({
  salary,
  previous,
  calculation,
  position,
  month,
}: {
  salary: Salary
  previous: Salary | null
  calculation: Calculation
  position: NonNullable<Salary['position']>
  month: string
}) {
  const totalPercent = Object.values(calculation.items).reduce((sum, item) => sum + item.percent, 0)
  const maxPercent = kinds.reduce((sum, kind) => sum + kind.cap, 0)
  const basePart = calculation.base + calculation.bonus > 0 ? (calculation.base / (calculation.base + calculation.bonus)) * 100 : 100
  const share = salary.employmentShare ?? 0

  return (
    <div className="space-y-4">
      <p className="px-1 text-xs leading-5 text-slate-500">{salary.history ? 'Tanlangan oy uchun saqlangan hisob.' : 'Joriy hisob oy davomida ustama va jarimalarga qarab yangilanadi.'}</p>
      {previous?.calculation && (
        <Panel aria-label="O‘tgan oy bilan taqqoslash" className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
          {[
            { label: 'O‘tgan oy', value: money(previous.calculation.total) },
            { label: 'Joriy oy', value: money(calculation.total) },
            { label: 'O‘zgarish', value: `${calculation.total - previous.calculation.total >= 0 ? '+' : '−'}${money(Math.abs(calculation.total - previous.calculation.total))}`, positive: calculation.total >= previous.calculation.total },
          ].map((item) => (
            <div key={item.label} className="min-w-0 rounded-xl border border-slate-100 bg-surface-muted px-3 py-3">
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className={`mt-1 break-words text-sm font-bold tabular-nums ${'positive' in item ? (item.positive ? 'text-emerald-700' : 'text-rose-700') : 'text-slate-900'}`}>{item.value}</p>
            </div>
          ))}
        </Panel>
      )}
      {/* Umumiy hisob */}
      <Panel aria-label="Oylik hisobi">
        <div className="grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="min-w-0 border-b border-slate-200 px-4 py-5 sm:px-6 sm:py-6 md:border-b-0 md:border-r">
            <p className="text-sm text-slate-500">{monthLabel(month)} uchun hisoblangan oylik</p>
            <p className="mt-2 break-words font-display text-3xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
              {amountOnly(calculation.total)}
              <span className="ml-2 text-base font-medium text-slate-500 sm:text-lg">so‘m</span>
            </p>

            {/* Bazaviy va ustama ulushi */}
            <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
              <span className="h-full bg-brand-500" style={{ width: `${basePart}%` }} />
              {kinds.map(({ key, color }) => {
                const amount = (calculation.items[key]?.amount ?? 0)
                return amount > 0 ? (
                  <span key={key} className={`h-full ${color} border-l-2 border-[var(--color-surface)]`} style={{ width: `${(amount / (calculation.base + calculation.bonus)) * 100}%` }} />
                ) : null
              })}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2 rounded-full bg-brand-500" />
                Bazaviy maosh
              </span>
              {kinds
                .filter(({ key }) => (calculation.items[key]?.amount ?? 0) > 0)
                .map(({ key, title, color }) => (
                  <span key={key} className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className={`size-2 rounded-full ${color}`} />
                    {title}
                  </span>
                ))}
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
              <InfoOutlinedIcon aria-hidden="true" sx={{ fontSize: 14 }} />
              Jarimalar chegirilgan. Soliq va boshqa ushlanmalar hisobga olinmagan.
            </p>
          </div>

          <dl className="flex min-w-0 flex-col justify-center divide-y divide-slate-100 px-4 py-3 sm:px-6">
            <Row label="Bazaviy maosh" value={money(calculation.base)} />
            <Row
              label={`Ustamalar (${percent(totalPercent)})`}
              value={`${calculation.bonus ? '+' : ''}${money(calculation.bonus)}`}
              valueClass={calculation.bonus ? 'text-emerald-700' : undefined}
            />
            <Row label={`Jarimalar (−${calculation.penalty?.percent ?? 0}%)`} value={`−${money(calculation.penalty?.amount ?? 0)}`} valueClass="text-rose-700" />
            <Row label="Jami" value={money(calculation.total)} strong />
          </dl>
        </div>

        <dl className="grid min-w-0 grid-cols-2 gap-4 border-t border-slate-200 bg-surface-muted px-4 py-4 sm:grid-cols-3 sm:px-6">
          <Fact className="col-span-2 sm:col-span-1" label="Lavozim" value={position.label} />
          <Fact label="Ish hissasi" value={`${number(share)} stavka`} />
          <Fact label="Yillik dars yuklamasi" value={`${number(calculation.hours)} soat`} />
        </dl>

        <details className="group border-t border-slate-200">
          <summary className={`flex min-h-11 cursor-pointer list-none items-center gap-2 px-4 py-3 text-xs font-medium text-slate-600 hover:text-slate-900 sm:px-6 [&::-webkit-details-marker]:hidden ${focusRing}`}>
            <FunctionsRoundedIcon aria-hidden="true" sx={{ fontSize: 16 }} />
            Hisoblash formulasi
            <ExpandMoreRoundedIcon aria-hidden="true" sx={{ fontSize: 18 }} className="ml-auto transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <div className="grid gap-2 px-4 pb-4 sm:px-6">
            <Formula label="Bazaviy maosh" expr={`${money(position.salary)} × ${number(share)} ÷ ${number(position.tariffShare ?? 1)}`} result={money(calculation.base)} />
            <Formula label="Dars yuklamasi" expr={`${number(position.hours)} soat × ${number(share)} ÷ ${number(position.tariffShare ?? 1)}`} result={`${number(calculation.hours)} soat`} />
            <Formula label="Ustamalar" expr={`${money(calculation.base)} × ${percent(totalPercent)}`} result={money(calculation.bonus)} />
          </div>
        </details>
      </Panel>

      {/* Ustamalar */}
      <Panel aria-labelledby="salary-bonus-heading">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
          <div>
            <h2 id="salary-bonus-heading" className="text-base font-semibold text-slate-900">
              Ustamalar
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Avtomatik ustamalar — 5%; mas’uliyat — 5% yoki 10%. LMS hozircha hisoblanmaydi.
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-slate-900 tabular-nums">{money(calculation.bonus)}</p>
            <p className="text-xs text-slate-500 tabular-nums">
              {percent(totalPercent)} / {maxPercent}% mumkin
            </p>
          </div>
        </div>

        <ul className="grid gap-px bg-slate-100 sm:grid-cols-2 xl:grid-cols-3">
          {kinds.map(({ key, title, rule, icon: Icon, color, cap }) => {
            const item = calculation.items[key] ?? { percent: 0, amount: 0 }
            const earned = item.percent > 0
            return (
              <li key={key} className="flex min-w-0 flex-col gap-3 bg-surface p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className={`grid size-9 shrink-0 place-items-center rounded-control border ${
                      earned ? 'border-emerald-100 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-surface-muted text-slate-500'
                    }`}
                  >
                    <Icon sx={{ fontSize: 18 }} />
                  </span>
                  <Badge tone={earned ? 'success' : 'neutral'}>
                    {earned && <CheckCircleOutlineRoundedIcon aria-hidden="true" sx={{ fontSize: 13 }} />}
                    {cap === 0 ? 'Tez kunda' : earned ? 'Hisobga kiritilgan' : 'Bu oy yo‘q'}
                  </Badge>
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
                  <p className="mt-0.5 text-xs leading-5 text-slate-500">{rule}</p>
                </div>
                {cap > 0 && <div className="mt-auto">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`text-base font-semibold tabular-nums ${earned ? 'text-slate-900' : 'text-slate-400'}`}>
                      {money(item.amount)}
                    </span>
                    <span className={`text-xs font-medium tabular-nums ${earned ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {earned ? '+' : ''}
                      {percent(item.percent)} / {cap}%
                    </span>
                  </div>
                  <div
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-label={`${title}: ${percent(item.percent)} / ${cap}%`}
                    aria-valuemin={0}
                    aria-valuemax={cap}
                    aria-valuenow={item.percent}
                  >
                    <span className={`block h-full rounded-full ${color}`} style={{ width: `${Math.min(100, (item.percent / cap) * 100)}%` }} />
                  </div>
                </div>}
              </li>
            )
          })}
        </ul>

        <p className="border-t border-slate-200 bg-surface-muted px-4 py-3 text-xs leading-5 text-slate-500 sm:px-6">
          Foizlar ish hissasi hisobga olingan bazaviy maoshga nisbatan hisoblanadi.
        </p>
      </Panel>

      {/* Tasdiqlangan ishlar */}
      <Panel>
        <details className="group">
          <summary className={`flex min-h-11 cursor-pointer list-none items-center gap-3 px-4 py-4 sm:px-6 [&::-webkit-details-marker]:hidden ${focusRing}`}>
            <span className="text-sm font-semibold text-slate-900">Tasdiqlangan ishlar</span>
            <span className="flex gap-1.5">
              <Badge tone="neutral">{salary.articles.length} maqola</Badge>
              <Badge tone="neutral">{salary.lessons.length} dars</Badge>
            </span>
            <ExpandMoreRoundedIcon aria-hidden="true" sx={{ fontSize: 20 }} className="ml-auto text-slate-500 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <div className="grid min-w-0 gap-6 border-t border-slate-200 px-4 py-4 sm:px-6 md:grid-cols-2">
            <WorkList title="Maqolalar" empty="Bu oy uchun tasdiqlangan maqola yo‘q.">
              {salary.articles.map((article) => (
                <WorkItem
                  key={article.id}
                  icon={<ArticleOutlinedIcon sx={{ fontSize: 18 }} />}
                  title={article.documentName}
                  meta={`Tasdiqlangan: ${formatDate(article.reviewedAt)}`}
                />
              ))}
            </WorkList>
            <WorkList title="Darslar" empty="Bu oyda tasdiqlangan dars yo‘q.">
              {salary.lessons.map((lesson) => (
                <WorkItem
                  key={lesson.id}
                  icon={<CoPresentOutlinedIcon sx={{ fontSize: 18 }} />}
                  title={lesson.subject}
                  meta={lessonKind(lesson.kind)}

                />
              ))}
            </WorkList>
          </div>
        </details>
      </Panel>

      <aside className="flex items-start gap-2.5 rounded-panel border border-dashed border-slate-200 px-4 py-3 text-xs leading-6 text-slate-500">
        <InfoOutlinedIcon aria-hidden="true" sx={{ fontSize: 16 }} className="mt-1 shrink-0" />
        <ul className="list-disc space-y-0.5 pl-4">
          <li>LMS — tez kunda, hozircha maoshga qo‘shilmaydi.</li><li>Ustoz-shogird uchun hisobot tasdiqlangan oyga avtomatik 5% beriladi.</li><li>Mas’uliyat foizi ilmiy bo‘lim tomonidan har oy alohida belgilanadi.</li>
          <li>Oldingi oylar ham hozirgi lavozim va ish hissangiz bo‘yicha hisoblanadi.</li>
          <li>Tasdiqlash sanasi saqlanmagan eski darslar avtomatik hisobga kirmaydi.</li>
        </ul>
      </aside>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Kichik yordamchi komponentlar                                       */
/* ------------------------------------------------------------------ */

function Row({ label, value, valueClass, strong }: { label: string; value: string; valueClass?: string; strong?: boolean }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
      <dt className={`text-sm ${strong ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>{label}</dt>
      <dd className={`break-words text-sm font-semibold tabular-nums ${valueClass ?? 'text-slate-900'} ${strong ? 'text-base' : ''}`}>{value}</dd>
    </div>
  )
}

function Fact({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-slate-900 tabular-nums">{value}</dd>
    </div>
  )
}

function Formula({ label, expr, result }: { label: string; expr: string; result: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 rounded-control bg-surface-muted px-3 py-2 text-xs leading-5">
      <span className="w-full text-slate-500 sm:w-32">{label}</span>
      <span className="text-slate-600 tabular-nums">{expr} =</span>
      <strong className="font-semibold text-slate-900 tabular-nums">{result}</strong>
    </div>
  )
}

function WorkList({ title, empty, children }: { title: string; empty: string; children: ReactNode[] }) {
  return (
    <section className="min-w-0">
      <h3 className="text-xs font-semibold text-slate-500">{title}</h3>
      {children.length ? (
        <ul className="mt-2 divide-y divide-slate-100">{children}</ul>
      ) : (
        <p className="mt-2 rounded-control bg-surface-muted px-3 py-3 text-sm text-slate-500">{empty}</p>
      )}
    </section>
  )
}

function WorkItem({ icon, title, meta, extra }: { icon: ReactNode; title: string; meta: string; extra?: ReactNode }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-control border border-brand-100 bg-brand-50 text-brand-700">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-medium text-slate-800">{title}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          {meta}
          {extra}
        </p>
      </div>
    </li>
  )
}