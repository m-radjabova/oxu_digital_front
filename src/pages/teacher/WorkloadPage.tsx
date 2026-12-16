import Modal from "../../components/ui/Modal";
import SubstitutionWorkload from "../../components/SubstitutionWorkload";
import { downloadFilename } from "../../utils/downloadFilename";
import { useColumnTable } from "../../hooks/useColumnTable";
import TableFilters from "../../components/ui/TableFilters";
import { DonutChart } from "../../components/charts/Charts";
import { useCallback, useEffect, useMemo, useState } from "react";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import LayersRoundedIcon from "@mui/icons-material/LayersRounded";
import PrintRoundedIcon from "@mui/icons-material/PrintRounded";
import FileDownloadRoundedIcon from "@mui/icons-material/FileDownloadRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import { api, apiDownload } from "../../lib/api";
import { subscribeToRealtime } from "../../lib/realtime";
import { getTodayDateKey } from "../../utils/date";
import Pagination from "../../components/Pagination";
import { Skeleton } from "../../components/ui/Skeleton";
import MetricCard from "../../components/ui/MetricCard";
import { Table, Th, Td, Tr } from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import FilterSelect from "../../components/ui/FilterSelect";
import PageHeading from "../../components/PageHeading";
import { inputClass } from "../../components/ui/fieldStyles";

type Kind = "lecture" | "practice" | "lab";
type Totals = Record<Kind | "total", number>;
type Row = {
  subjectId: string;
  subject: string;
  code: string;
  groups: string[];
  groupIds: string[];
  type: Kind;
  hours: number;
  completed: number;
  students: number;
};
type Workload = {
  year: number;
  years: number[];
  semester: string;
  teacher: { name: string; email: string; departments: string[] };
  totals: Totals;
  annual: Totals;
  position: { label: string; hours: number; tariffShare?: number } | null;
  employmentShare: number | null;
  quota: { expected: number | null; planned: number; completed: number; remaining: number | null; excess: number | null; toComplete: number | null; status: string };
  rows: Row[];
  substitutions?: { id: string; subject: string; groups: string[]; date: string; period: number; originalTeacher: string; reason: string; hours: number; completed: boolean }[];
};
const typeLabels: Record<Kind, string> = {
  lecture: "Ma’ruza",
  practice: "Amaliyot",
  lab: "Laboratoriya",
};
const colors: Record<Kind, string> = {
  lecture: "var(--color-chart-primary)",
  practice: "var(--color-chart-secondary)",
  lab: "var(--color-chart-accent)",
};
const tones: Record<Kind, string> = {
  lecture: "bg-brand-50 text-brand-700",
  practice: "bg-slate-100 text-slate-700",
  lab: "bg-slate-100 text-slate-700",
};
const limit = 10;

function todayAcademicYear() {
  const [year, month] = getTodayDateKey().split("-").map(Number);
  return month >= 9 ? year : year - 1;
}
function WorkloadSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-5"
    >
      <span className="sr-only">Yuklama ma’lumotlari yuklanmoqda</span>
      <div
        aria-hidden="true"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-surface p-5 shadow-card"
          >
            <Skeleton className="size-12 shrink-0 rounded-2xl" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-3 w-32 max-w-full" />
              <Skeleton className="h-7 w-24" />
            </div>
          </div>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="flex flex-wrap items-center gap-5 rounded-panel border border-slate-200 bg-surface p-5 shadow-card"
      >
        <Skeleton className="size-12 shrink-0 rounded-full" />
        <div className="min-w-32 space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-4 w-36" />
        </div>
        <div className="hidden h-10 w-px bg-slate-100 sm:block" />
        <div className="min-w-40 flex-1 space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-4 w-48 max-w-full" />
        </div>
        <div className="hidden space-y-2 md:block">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-4 w-36" />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_330px]"
      >
        <div className="overflow-hidden rounded-panel border border-slate-200 bg-surface p-4 shadow-card">
          <div className="mb-4 flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3 w-16" />
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-4">
            <div className="grid grid-cols-4 gap-4">
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-12" />
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="grid grid-cols-4 items-center gap-4 px-4 py-5"
              >
                <Skeleton className="h-3.5 w-14 max-w-full" />
                <div className="space-y-2">
                  <Skeleton className="h-3.5 w-32 max-w-full" />
                  <Skeleton className="h-2.5 w-16 max-w-full" />
                </div>
                <Skeleton className="h-6 w-20 max-w-full rounded-md" />
                <Skeleton className="h-3.5 w-12 max-w-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <div className="rounded-panel border border-slate-200 bg-surface p-5 shadow-card">
            <Skeleton className="h-5 w-36" />
            <div className="mt-6 flex items-center justify-center gap-5">
              <Skeleton className="size-36 shrink-0 rounded-full" />
              <div className="space-y-3">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          </div>
          <div className="rounded-panel border border-slate-200 bg-surface p-5 shadow-card">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-4 h-8 w-28" />
            <Skeleton className="mt-3 h-3 w-32" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WorkloadPage() {
  const [substitutionsOpen, setSubstitutionsOpen] = useState(false);
  const [year, setYear] = useState(todayAcademicYear);
  const [semester, setSemester] = useState(() => {
    const month = Number(getTodayDateKey().slice(5, 7));
    return month >= 9 || month === 1 ? "fall" : "spring";
  });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    data?: Workload;
    error?: string;
  } | null>(null);
  const [downloadError, setDownloadError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const params = useMemo(
    () =>
      new URLSearchParams({
        year: String(year),
        semester,
        q: search.trim(),
      }).toString(),
    [year, semester, search],
  );
  const key = `${params}:${version}`;
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    let active = true;
    api<Workload>(`/lessons/my-workload?${params}`)
      .then((data) => {
        if (active) setResult({ key, data });
      })
      .catch((error) => {
        if (active)
          setResult({
            key,
            error:
              error instanceof Error
                ? error.message
                : "Yuklamani olishda xatolik.",
          });
      });
    return () => {
      active = false;
    };
  }, [params, key]);
  useEffect(
    () =>
      subscribeToRealtime((event) => {
        if (
          event.type === "lessons:changed" ||
          event.type === "attendance:changed" ||
          event.type === "employment:changed" ||
          event.type === "reconnected"
        )
          refresh();
      }),
    [refresh],
  );
  const loading = result?.key !== key;
  const data = !loading ? result?.data : undefined;
  const rowsSource = data?.rows || [];
  const tableModel = useColumnTable(
    rowsSource,
    [
      { id: "subject", label: "Fan", value: (r) => r.subject },
      { id: "groups", label: "Guruh", value: (r) => r.groups.join(", ") },
      {
        id: "type",
        label: "Dars turi",
        value: (r) => typeLabels[r.type],
        kind: "select",
      },
      {
        id: "hours",
        label: "Reja soati",
        value: (r) => r.hours,
        kind: "number",
      },
      {
        id: "completed",
        label: "O‘tilgan soat",
        value: (r) => r.completed,
        kind: "number",
      },
    ],
    () => setPage(1),
  );
  const rows = tableModel.rows;

  const totalPages = Math.max(1, Math.ceil(rows.length / limit));
  const displayRows = rows.slice((page - 1) * limit, page * limit);
  const progress = data?.totals || {
    lecture: 0,
    practice: 0,
    lab: 0,
    total: 0,
  };
  const years = [...new Set([year, ...(result?.data?.years || [])])].sort(
    (a, b) => b - a,
  );
  async function download() {
    setDownloading(true);
    setDownloadError("");
    try {
      const blob = await apiDownload(`/lessons/my-workload/export?${params}`);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = downloadFilename([
        'Dars yuklamalari',
        data?.teacher.name,
        [...new Set((data?.rows || []).flatMap(row => row.groups))].join(', '),
        `${year}-${year + 1}`,
        { fall: 'Kuzgi semestr', spring: 'Bahorgi semestr', all: 'O‘quv yili' }[data?.semester || ''],
      ], 'xlsx');
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setDownloadError(
        error instanceof Error
          ? error.message
          : "Excel faylini yuklab bo‘lmadi.",
      );
    } finally {
      setDownloading(false);
    }
  }
  const stats = [
    {
      label: "Tanlangan davr yuklamasi",
      value: progress.total,
      icon: <LayersRoundedIcon />,
    },
    {
      label: "Ma’ruza",
      value: progress.lecture,
      icon: <MenuBookRoundedIcon />,
    },
    {
      label: "Amaliyot",
      value: progress.practice,
      icon: <GroupsRoundedIcon />,
    },
    {
      label: "Laboratoriya",
      value: progress.lab,
      icon: <ScienceRoundedIcon />,
    },
  ];
  function table(list: Row[], start: number) {
    return (
      <Table caption="Darslar bo‘yicha yuklama" minWidth="min-w-[760px]">
        <thead className="bg-surface-muted text-xs text-table-heading">
          <Tr>
            <Th className="px-3 py-3">№</Th>
            <Th className="px-3 py-3">Guruh</Th>
            <Th className="px-3 py-3">Fan nomi</Th>
            <Th className="px-3 py-3">Dars turi</Th>
            <Th className="px-3 py-3">Reja <Help text="Tanlangan davrda jadvalga kiritilgan, bekor qilinmagan darslarning akademik soatlari jami." /></Th>
            <Th className="px-3 py-3">O‘tilgan <Help text="O‘tilgan deb belgilangan yoki shu sana uchun davomati kiritilgan darslarning akademik soatlari." /></Th>
            <Th className="px-3 py-3">Talabalar</Th>
          </Tr>
        </thead>
        <tbody>
          {list.map((row, index) => (
            <Tr
              className="border-b border-slate-100 even:bg-slate-50/70"
              key={`${row.subjectId}-${row.type}-${row.groupIds.join("-")}`}
            >
              <Td className="px-3 py-3 text-slate-500">{start + index + 1}</Td>
              <Td className="px-3 py-3 font-semibold text-slate-700">
                {row.groups.join(", ")}
              </Td>
              <Td className="px-3 py-3 font-medium text-slate-800">
                {row.subject}
                <small className="block text-slate-400">{row.code}</small>
              </Td>
              <Td className="px-3 py-3">
                <span
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${tones[row.type]}`}
                >
                  {typeLabels[row.type]}
                </span>
              </Td>
              <Td className="px-3 py-3 font-semibold">{row.hours} soat</Td>
              <Td className="px-3 py-3">{row.completed} soat</Td>
              <Td className="px-3 py-3">{row.students}</Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    );
  }
  return (
    <div
      id="teacher-workload"
      className="mx-auto w-full max-w-[1600px] space-y-5 px-3 pb-8 sm:px-5"
    >
      <style>
        {
          "@media print { body * { visibility: hidden !important; } #teacher-workload, #teacher-workload * { visibility: visible !important; } #teacher-workload { position: absolute; inset: 0; width: 100%; max-width: none; padding: 0; } .workload-no-print { display: none !important; } .workload-print { display: block !important; } }"
        }
      </style>
      <Modal open={substitutionsOpen} onClose={() => setSubstitutionsOpen(false)} title="O‘rinbosarlik darslari" description="Tanlangan davrdagi darslar" size="md" scrollable><div className="p-4 sm:p-5"><SubstitutionWorkload items={data?.substitutions || []} /></div></Modal>
      <PageHeading
        eyebrow="O‘qituvchi kabineti"
        title="O‘qituvchi yuklamasi"
        description="Semestr va yillik dars yuklamalari tahlili."
        icon={<SchoolRoundedIcon />}
        action={<Button variant="secondary" onClick={() => setSubstitutionsOpen(true)}>O‘rinbosarlik darslari {data?.substitutions?.length ? `(${data.substitutions.length})` : ""}</Button>}
      />

      <div className="workload-no-print grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(280px,340px)_minmax(200px,1fr)_auto_auto]">
        <FilterSelect
          aria-label="O‘quv yili va semestr"
          value={`${year}:${semester}`}
          onChange={(e) => {
            const [selectedYear, selectedSemester] = e.target.value.split(':');
            setYear(Number(selectedYear));
            setSemester(selectedSemester);
            setPage(1);
          }}
        >
          {years.map((y) => (
            <optgroup key={y} label={`${y}–${y + 1} o‘quv yili`}>
              <option value={`${y}:fall`}>{y}–{y + 1} · Kuzgi semestr</option>
              <option value={`${y}:spring`}>{y}–{y + 1} · Bahorgi semestr</option>
              <option value={`${y}:all`}>{y}–{y + 1} · Butun o‘quv yili</option>
            </optgroup>
          ))}
        </FilterSelect>
        <div className="relative">
          <SearchRoundedIcon
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            sx={{ fontSize: 20 }}
          />
          <input
            className={`${inputClass} !mt-0 h-11 pl-10`}
            aria-label="Fan yoki guruhni qidirish"
            placeholder="Guruh, fan nomi yoki kodi..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <Button
          variant="secondary"
          startIcon={<PrintRoundedIcon />}
          disabled={loading || !data}
          onClick={() => window.print()}
        >
          Chop etish
        </Button>
        <Button
          variant="secondary"
          startIcon={<FileDownloadRoundedIcon />}
          loading={downloading}
          disabled={loading || !data}
          onClick={() => void download()}
        >
          Excelga eksport
        </Button>
      </div>
      <p className="text-xs text-slate-500">
        Kuzgi semestr: sentabr–yanvar; bahorgi semestr: fevral–avgust. Har bir
        dars o‘qituvchi yuklamasida bir marta hisoblanadi.
      </p>
      {downloadError && (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700"
        >
          {downloadError}
        </p>
      )}
      {loading ? (
        <WorkloadSkeleton />
      ) : result?.error ? (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 p-5 text-sm text-rose-700"
        >
          {result.error}{" "}
          <button onClick={refresh} className="font-semibold underline">
            Qayta urinish
          </button>
        </div>
      ) : (
        data && (
          <>
            <section className="min-w-0 overflow-hidden rounded-panel border border-slate-200 bg-surface shadow-card" aria-label="Yillik me’yor nazorati">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 px-4 py-4 sm:px-5"><div><h2 className="text-base font-semibold text-slate-900">Yillik me’yor nazorati</h2><p className="mt-1 text-xs text-slate-500">Butun o‘quv yili bo‘yicha · semestr filtri ta’sir qilmaydi</p></div><span className="text-xs text-slate-500">{year}–{year + 1} o‘quv yili</span></div>
              {data.quota.expected === null ? <p className="px-4 py-4 text-sm leading-6 text-amber-800 sm:px-5">Lavozim yoki ish hissasi belgilanmagan. Administratorga murojaat qiling.</p> : <>
                <dl className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-3 sm:px-5">{[
                  ['Yillik me’yor', data.quota.expected], ['Jadvalga kiritilgan', data.quota.planned], ['O‘tilgan', data.quota.completed],
                ].map(([label, value]) => <div key={label} className="min-w-0 rounded-control border border-slate-100 bg-surface-muted/50 p-4"><dt className="text-xs leading-5 text-slate-500">{label}</dt><dd className="mt-1 break-words text-xl font-semibold text-slate-900 tabular-nums">{value} <span className="text-xs font-normal text-slate-500">soat</span></dd></div>)}</dl>
                {data.quota.expected > 0 && <div className="grid gap-5 border-t border-slate-100 px-4 py-4 sm:grid-cols-2 sm:px-5">
                  {[{ id: 'annual-plan-progress', label: 'Yillik rejani to‘ldirish', value: data.quota.planned, remaining: data.quota.remaining, note: 'Rejalashtirilmagan' }, { id: 'annual-completed-progress', label: 'Darslarni o‘tish', value: data.quota.completed, remaining: data.quota.toComplete, note: 'O‘tish uchun qolgan' }].map(item => <div key={item.id}>
                    <div className="mb-2 flex items-center justify-between gap-2 text-xs"><label htmlFor={item.id} className="font-medium text-slate-700">{item.label}</label><span className="tabular-nums text-slate-500">{item.value} / {data.quota.expected} soat</span></div>
                    <progress id={item.id} max={data.quota.expected ?? 0} value={Math.min(item.value, data.quota.expected ?? 0)} className="block h-2 w-full overflow-hidden rounded-full bg-surface-muted accent-action-primary [&::-webkit-progress-bar]:bg-surface-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-action-primary [&::-moz-progress-bar]:bg-action-primary" />
                    <p className="mt-2 text-xs text-slate-500">{item.note}: <strong className="font-semibold text-slate-700">{item.remaining} soat</strong></p>
                  </div>)}
                </div>}
                <div className="border-t border-slate-200 bg-surface-muted px-4 py-3 sm:px-5">
                  <p className={`border-l-2 pl-3 text-sm font-medium leading-6 ${data.quota.status === 'exact' ? 'border-emerald-500 text-emerald-700' : data.quota.status === 'over' ? 'border-rose-500 text-rose-700' : 'border-amber-500 text-amber-800'}`}>
                    {data.quota.status === 'exact' ? 'Yillik reja me’yorga to‘liq mos.' : data.quota.status === 'over' ? `Me’yordan ${data.quota.excess} soat ortiq. Jadvalni tuzating.` : `Yillik reja hali to‘liq emas: ${data.quota.remaining} soat yetishmaydi.`}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">{data.position?.label}: {data.position?.hours} soat × {data.employmentShare} hissa ÷ {data.position?.tariffShare ?? 1} tarif hissasi = {data.quota.expected} soat. Me’yor butun o‘quv yili uchun; filtrlar uni o‘zgartirmaydi.</p>
                </div>
              </>}
            </section>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((item, index) => <MetricCard key={item.label} icon={item.icon} label={item.label} value={<>{item.value} <span className="text-xs font-normal text-slate-500">soat</span></>} tone={index === 0 ? 'brand' : 'slate'} />)}
            </div>
            <div className="flex flex-wrap items-center gap-5 rounded-panel border border-slate-200 bg-surface p-5 shadow-card">
              <span className="grid size-12 place-items-center rounded-full bg-blue-100 font-semibold text-blue-700">
                {data.teacher.name
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <div>
                <p className="text-xs text-slate-500">F.I.O.</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {data.teacher.name}
                </p>
              </div>
              <div className="hidden h-10 w-px bg-slate-200 sm:block" />
              <div>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <AccountBalanceRoundedIcon sx={{ fontSize: 15 }} /> Kafedra
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {data.teacher.departments.join(", ") || "Ko‘rsatilmagan"}
                </p>
              </div>
              <div className="sm:ml-auto">
                <p className="text-xs text-slate-500">Hisob</p>
                <p className="mt-1 text-sm text-slate-600">
                  {data.teacher.email}
                </p>
              </div>
            </div>
            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
              <div className="overflow-hidden rounded-panel border border-slate-200 bg-surface p-4 shadow-card">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-semibold text-slate-900">
                    Darslar bo‘yicha yuklama
                  </h2>
                  <span className="text-xs text-slate-500">
                    {rows.length} ta natija
                  </span>
                </div>
                <TableFilters model={tableModel} />
                {rows.length ? (
                  <>
                    <div className="workload-no-print overflow-x-auto">
                      {table(displayRows, (page - 1) * limit)}
                    </div>
                    <div className="workload-print hidden">
                      {table(rows, 0)}
                    </div>
                    <div className="workload-no-print mt-4">
                      <Pagination
                        page={page}
                        totalPages={totalPages}
                        total={rows.length}
                        limit={limit}
                        onPageChange={setPage}
                      />
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">
                    {search
                      ? "Qidiruv bo‘yicha dars topilmadi."
                      : "Tanlangan davrda sizga dars biriktirilmagan."}
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <section className="rounded-panel border border-slate-200 bg-surface p-5 shadow-card">
                  <h2 className="font-semibold text-slate-900">Yuklama tarkibi</h2>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-5">
                    <DonutChart
                      title="Yuklama tarkibi"
                      size={144}
                      stroke={24}
                      label={
                        <div className="text-xl font-semibold">
                          {progress.total}
                          <small className="block text-xs">soat</small>
                        </div>
                      }
                      data={(["lecture", "practice", "lab"] as Kind[]).map(
                        (kind) => ({
                          name: typeLabels[kind],
                          value: progress[kind],
                          color: colors[kind],
                        }),
                      )}
                    />
                    <div className="space-y-2">
                      {(["lecture", "practice", "lab"] as Kind[]).map(
                        (kind) => (
                          <p
                            key={kind}
                            className="flex items-center gap-2 text-xs font-semibold text-slate-600"
                          >
                            <span
                              className="size-2.5 rounded-sm"
                              style={{ background: colors[kind] }}
                            />
                            {typeLabels[kind]}: {progress[kind]} soat
                          </p>
                        ),
                      )}
                    </div>
                  </div>
                </section>
                <section className="rounded-panel border border-slate-200 bg-surface p-5 shadow-card">
                  <h2 className="text-sm font-semibold text-slate-700">
                    Yillik umumiy yuklama
                  </h2>
                  <p className="mt-3 text-3xl font-semibold text-slate-900">
                    {data.annual.total} <span className="text-lg">soat</span>
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {year}–{year + 1} o‘quv yili
                  </p>
                </section>
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
}

function Help({ text }: { text: string }) { return <details className="relative inline-block text-left"><summary className="cursor-pointer list-none" aria-label="Tushuntirish">ⓘ</summary><span className="absolute left-0 z-10 w-64 rounded-lg border bg-surface p-3 text-xs font-normal text-slate-800 shadow-lg">{text}</span></details> }
