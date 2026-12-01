import { Skeleton } from '../../components/ui/Skeleton'

export default function DepartmentLimitsSkeleton({ tab }: { tab: number }) {
  const panel = 'rounded-[22px] border border-slate-200 bg-surface shadow-[0_4px_16px_color-mix(in_srgb,var(--color-brand-600)_3.1%,transparent)]'
  return (
    <div role="status" aria-label="Kafedra limitlari yuklanmoqda">
      <span className="sr-only">Ma’lumotlar yuklanmoqda…</span>
      <div aria-hidden="true">
        <div className="my-[18px] grid grid-cols-2 gap-2.5 md:my-[22px_26px] md:grid-cols-5 lg:gap-3.5">
          {Array.from({ length: 5 }, (_, index) => (
            <div className={`${panel} min-w-0 p-3 sm:p-4 lg:p-[20px_17px] max-md:last:col-span-full`} key={index}>
              <div className="mb-[22px] flex items-center gap-2.5 lg:gap-[13px]">
                <Skeleton className="size-10 shrink-0 rounded-[13px] lg:size-[54px] lg:rounded-2xl" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-7 w-full" />
                </div>
              </div>
              <div className="flex min-w-[130px] items-center gap-3">
                <Skeleton className="h-2.5 flex-1 rounded-full" />
                <Skeleton className="h-4 w-9" />
              </div>
            </div>
          ))}
        </div>
        <div className="mb-4 flex gap-2 overflow-x-auto px-0.5 pt-0.5 pb-1.5 sm:mb-6 sm:gap-3">
          {[200, 330, 240].map(width => (
            <div key={width} className="flex max-w-[85vw] shrink-0 items-center gap-2.5 rounded-[15px] border border-slate-200 bg-surface px-3.5 py-2.5 sm:px-[22px] sm:py-3.5" style={{ width }}>
              <Skeleton className="size-6 shrink-0" />
              <Skeleton className="h-4 flex-1" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 items-start gap-[22px] xl:grid-cols-[minmax(0,2.35fr)_minmax(275px,1fr)]">
          <div className={`${panel} min-w-0 rounded-[18px] p-4 sm:rounded-[22px] sm:p-[22px]`}>
            <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
              <div className="w-2/3 space-y-3">
                <Skeleton className="h-6 w-3/4 max-w-64" />
                {tab !== 0 && <Skeleton className="h-3 w-full" />}
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
            {tab === 1 && <Skeleton className="mb-5 h-11 w-full max-w-96 rounded-xl" />}
            {tab === 2 && (
              <>
                <div className="mb-5 flex flex-wrap gap-3">
                  {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-3 w-20" />)}
                </div>
                <Skeleton className="mb-5 h-52 w-full rounded-xl" />
              </>
            )}
            <div className="grid grid-cols-[minmax(100px,2fr)_1fr_1fr] items-center gap-3 rounded-xl bg-brand-50 px-[9px] py-[17px] md:grid-cols-[minmax(140px,2fr)_repeat(3,minmax(45px,1fr))_minmax(75px,1.2fr)] md:gap-4 [&>:nth-child(n+4)]:max-md:hidden">
              {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-4 w-3/4" />)}
            </div>
            {Array.from({ length: tab === 2 ? 6 : 9 }, (_, index) => (
              <div key={index}>
                {tab === 0 && index === 5 && <Skeleton className="my-3 h-12 w-full rounded-xl" />}
                <div className="grid min-h-[59px] grid-cols-[minmax(100px,2fr)_1fr_1fr] items-center gap-3 border-b border-slate-100 px-[9px] py-3 md:grid-cols-[minmax(140px,2fr)_repeat(3,minmax(45px,1fr))_minmax(75px,1.2fr)] md:gap-4 [&>:nth-child(n+4)]:max-md:hidden">
                  <div className="flex min-w-0 items-center gap-3">
                    <Skeleton className="size-9 shrink-0 rounded-xl" />
                    <Skeleton className={`h-4 ${index % 2 ? 'w-2/3' : 'w-full'}`} />
                  </div>
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-4 md:grid md:grid-cols-[2fr_1fr] md:items-start xl:flex">
            <div className={`${panel} p-[18px_14px] sm:p-[22px_17px]`}>
              <Skeleton className="h-7 w-3/4" />
              <div className="mt-[22px] grid gap-2.5 md:grid-cols-2 xl:grid-cols-1">
                {Array.from({ length: 4 }, (_, index) => (
                  <div className="flex min-h-[79px] items-center gap-3 rounded-[15px] border border-slate-100 bg-surface px-2.5 py-[13px]" key={index}>
                    <Skeleton className="size-11 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1 space-y-3">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-5/6" />
                    </div>
                  </div>
                ))}
              </div>
              <Skeleton className="mt-5 h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-4/5" />
            </div>
            <div className="space-y-4 rounded-[20px] border border-amber-200 bg-amber-100 p-[18px] sm:p-[21px]">
              <Skeleton className="h-7 w-1/2" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
