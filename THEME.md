# OXU Digital rang tizimi

Yagona manba: [`theme.config.mjs`](./theme.config.mjs). Palitra universitetning ko‘k brendi va och fonlarga asoslangan.

| Vazifa | Rang |
|---|---|
| Asosiy brend | `#1E3A8A` |
| Asosiy tugmalar va faol menyu | `#2563EB` |
| Ko‘k aksent | `#3B82F6` |
| Sahifa foni | `#F5F7FB` |
| Karta va modal | `#FFFFFF` |
| Ikkinchi fon | `#EFF3FF` |
| Asosiy matn | `#0F172A` |
| Ikkinchi matn | `#64748B` |
| Yordamchi matn | `#94A3B8` |
| Muvaffaqiyat | `#16A34A` |
| Jarayon / ogohlantirish | `#F59E0B` |
| Xatolik / rad etilgan | `#EF4444` |
| Ma’lumot | `#8B5CF6` |

## O‘zgartirish va tekshirish

1. `theme.config.mjs` ni tahrirlang.
2. `npm run theme:palette` ni bajaring. Generator `src/styles/theme-palette.css` va `src/index.css` dagi mavjud Tailwind tokenlarini sinxronlaydi.
3. `node --test scripts/theme-palette.test.mjs` va `npm run build` ni bajaring.

Generatsiya qilingan palitrani qo‘lda o‘zgartirmang. Semantik tokenlar light va dark rejimlar uchun alohida qiymat oladi. Binafsha, yashil va sariq ranglar holat va mazmunni ajratadi; asosiy navigatsiya va amallar ko‘k rangda.

## Komponentlar

- Sahifa: `bg-canvas`; karta: `bg-surface`; ikkinchi fon: `bg-surface-muted`.
- Matn: `text-slate-900`, `text-slate-500`, `text-slate-400`.
- Asosiy amal: `bg-action-primary text-white hover:bg-action-primary-hover`.
- Yumshoq ko‘k fon: `bg-accent-soft text-accent-ink`.
- Yon menyu: `from-sidebar-start to-sidebar-end`; faol element: `bg-sidebar-active`.
- CSS holatlari: `--color-status-success`, `--color-status-warning`, `--color-status-danger`, `--color-status-info`.
- Grafiklar: `--color-chart-primary`, `--color-chart-secondary`, `--color-chart-accent`, `--color-chart-track`.

`.theme-fixed` to‘q brend bloklaridagi ranglarni barqaror saqlaydi. `.theme-adaptive` shu blok ichidagi modal va dropdownni joriy rejimga moslaydi. Tasvirlar va foydalanuvchi tanlagan fan ranglari UI palitrasidan alohida.
