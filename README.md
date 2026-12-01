# OXU Digital frontend

React, TypeScript, Vite va Tailwind CSS asosidagi OXU Digital kabineti.

## Ishga tushirish

1. `npm install`
2. `.env.example` asosida `.env` faylini yarating. Production API manzili `VITE_API_ORIGIN` orqali belgilanadi. Development rejimida API so‘rovlari Vite orqali `http://127.0.0.1:5050` manziliga yo‘naltiriladi.
3. `npm run dev`

## Tekshiruvlar

- `npm run build` — TypeScript va production build.
- `npm run lint` — ESLint tekshiruvi.
- `npm run test:tables` — jadval filtr va saralash testlari.
- `npm run test:theme` — ranglar va kontrast testlari.

## Loyiha tuzilmasi

- `src/App.tsx` — marshrutlar va rollarga kirish cheklovlari.
- `src/pages/auth`, `admin`, `department`, `teacher`, `student` — tegishli bo‘lim sahifalari; sahifaga xos stillar shu sahifalar yonida saqlanadi.
- `src/components/layout` — kabinet joylashuvi va navigatsiya.
- `src/components/providers` — autentifikatsiya, tema, bildirishnoma va Telegram holati.
- `src/components/research` — ilmiy hujjatlarga umumiy komponentlar va stillar.
- `src/components/ui`, `dashboard`, `charts` — qayta ishlatiladigan interfeys qismlari.
- `src/context` va `src/hooks` — kontekstlar va ma’lumotlarni boshqaruvchi hooklar.
- `src/lib` — API, real vaqt ulanishi va jadval yordamchilari.
- `src/utils` — sohalarga xos hisoblash va formatlash funksiyalari.
- `src/assets`, `public` — ilova resurslari.
- `theme.config.mjs`, `src/styles/theme-palette.css` — ranglar manbasi va yaratilgan tema tokenlari; tafsilotlar `THEME.md` faylida.
- `tests` — jadval va tema testlari.

Yangi sahifa yoki komponent qo‘shishda uni tegishli rol yoki vazifa papkasiga joylashtiring; bir nechta bo‘limda ishlatiladigan qismlarni umumiy komponentlarga ajrating.
