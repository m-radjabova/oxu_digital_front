import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import type { Position } from "../utils/academicPositions";

export default function EmploymentPreview({
  position,
  share,
  positions,
}: {
  position: string;
  share: string;
  positions: Position[];
}) {
  const selected = positions.find((item) => item.value === position);
  const amount = Number(share);
  if (!selected) return null;
  const ready = share.trim() !== "" && Number.isFinite(amount) && amount >= 0;
  const format = (value: number) =>
    value.toLocaleString("uz-UZ", { maximumFractionDigits: 2 });
  return (
    <div
      className="overflow-hidden rounded-panel border border-slate-200 bg-surface px-4 py-4 text-sm shadow-card"
      aria-live="polite"
    >
      <p className="flex items-center gap-2 text-xs font-semibold text-slate-700">
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-control border border-brand-100 bg-brand-50 text-brand-700"
        >
          <CalculateOutlinedIcon sx={{ fontSize: 18 }} />
        </span>
        {ready ? "Tanlangan hissa uchun" : "1 hissa uchun"}
      </p>
      <dl className="mt-3 grid min-w-0 gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-slate-500">Bazaviy oylik</dt>
          <dd className="mt-1 break-words font-semibold text-slate-900 tabular-nums">
            {format(selected.salary * (ready ? amount : 1) / (selected.tariffShare ?? 1))} so‘m
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Yillik dars yuklamasi</dt>
          <dd className="mt-1 break-words font-semibold text-slate-900 tabular-nums">
            {format(selected.hours * (ready ? amount : 1) / (selected.tariffShare ?? 1))} soat
          </dd>
        </div>
      </dl>
      <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">
        Ustamalar bazaviy oylikka qo‘shiladi. Soliq va ushlanmalar kiritilmagan.
      </p>
    </div>
  );
}
