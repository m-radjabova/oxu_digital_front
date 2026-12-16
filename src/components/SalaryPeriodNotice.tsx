export default function SalaryPeriodNotice({
  month,
  historical,
  capturedAt,
}: {
  month: string;
  historical: boolean;
  capturedAt?: string;
}) {
  return (
    <aside
      aria-label="Hisob davri haqida"
      className="flex flex-wrap items-start justify-between gap-3 rounded-control border border-slate-200 bg-surface-muted px-4 py-3"
    >
      <div>
        <p className="text-sm font-semibold text-slate-800">
          {historical ? "Saqlangan maosh tarixi" : "Joriy oy hisobi"} · {month}
        </p>
        <p className="mt-1 max-w-3xl text-xs leading-5 text-slate-500">
          {historical
            ? "Bu davr uchun saqlangan ma’lumotlar ko‘rsatiladi. Ilgari saqlanmagan oylarni qayta tiklab bo‘lmaydi."
            : "Oy davomida tasdiqlangan ustamalar va kiritilgan jarimalar hisobni yangilaydi. Yakuniy summa oy davomida o‘zgarishi mumkin."}
        </p>
      </div>
      {historical && capturedAt && (
        <p className="text-xs leading-5 text-slate-500">
          Oxirgi saqlash
          <br />
          <span className="font-medium text-slate-700">
            {new Date(capturedAt).toLocaleString("uz-UZ", {
              timeZone: "Asia/Tashkent",
            })}
          </span>
        </p>
      )}
    </aside>
  );
}
