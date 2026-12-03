import { useId } from 'react'
import logo from '../../assets/logo.png'

/** OXU university emblem with clean presentation. */
export function OxuLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`relative block flex-none aspect-[340/446] h-auto overflow-hidden [filter:drop-shadow(0_3px_4px_#10296212)] ${className}`} aria-hidden="true">
      <img src={logo} alt="" decoding="async" className="absolute -left-[25.6%] -top-[9.1%] block h-auto w-[150%] max-w-none object-contain" />
    </span>
  )
}

/** A matching set of layered, two-tone illustrations with clear silhouettes. */
export function LoginFeatureIcon({ kind }: { kind: 'learning' | 'reports' | 'documents' }) {
  const id = useId().replace(/:/g, '')
  return <svg className="size-9 shrink-0 [filter:drop-shadow(0_2px_2px_#2156b412)] min-[701px]:size-[42px] xl:size-12" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-face`} x1="16" y1="8" x2="48" y2="55" gradientUnits="userSpaceOnUse"><stop stopColor="#ffffff" /><stop offset="1" stopColor="#c4dcff" /></linearGradient>
      <linearGradient id={`${id}-blue`} x1="15" y1="12" x2="49" y2="48" gradientUnits="userSpaceOnUse"><stop stopColor="#5b9aff" /><stop offset="1" stopColor="#1d4ed8" /></linearGradient>
    </defs>
    <ellipse cx="32" cy="56" rx="20" ry="3" fill="#1e40af" fillOpacity=".08" />
    <g stroke="#1d4ed8" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {kind === 'learning' && <>
        <path d="M14 37h34v11c-8 5-25 5-34 0V37Z" fill={`url(#${id}-face)`} />
        <path d="M15 43c10 4 22 4 32 0M20 49v3m21-3v3" strokeOpacity=".35" />
        <path d="M18 25h28v13c-8 6-20 6-28 0V25Z" fill={`url(#${id}-blue)`} />
        <path d="m7 23 25-12 25 12-25 12L7 23Z" fill={`url(#${id}-face)`} />
        <path d="m16 23 16-7 12 6" stroke="white" strokeWidth="2" />
        <path d="m32 23 19 5v14" stroke="#2563eb" strokeWidth="2" />
        <path d="m51 40-3 7h6l-3-7Z" fill="#3b82f6" />
        <path d="M32 35v6" stroke="white" strokeOpacity=".65" />
      </>}
      {kind === 'reports' && <>
        <rect x="11" y="9" width="42" height="43" rx="7" fill={`url(#${id}-face)`} />
        <path d="M12 18h40" strokeOpacity=".18" />
        <circle cx="17" cy="14" r="1" fill="#93c5fd" stroke="none" /><circle cx="21" cy="14" r="1" fill="#93c5fd" stroke="none" />
        <path d="M18 44h28" strokeOpacity=".35" />
        <rect x="19" y="34" width="6" height="10" rx="1.5" fill="#bfdbfe" stroke="none" />
        <rect x="29" y="27" width="6" height="17" rx="1.5" fill="#60a5fa" stroke="none" />
        <rect x="39" y="22" width="6" height="22" rx="1.5" fill={`url(#${id}-blue)`} stroke="none" />
        <path d="m19 29 9-7 7 2 11-9m-6 0h6v6" strokeWidth="2" />
        <path d="M18 50h27" stroke="white" strokeWidth="1.5" />
      </>}
      {kind === 'documents' && <>
        <path d="m12 23 26-5 12 29-28 8-10-32Z" fill="#bfdbfe" stroke="#7caaf2" />
        <path d="m16 15 28-2 6 33-29 5-5-36Z" fill="#e0edff" stroke="#6c9dec" />
        <path d="M23 8h20l10 10v29a4 4 0 0 1-4 4H27a4 4 0 0 1-4-4V8Z" fill={`url(#${id}-face)`} />
        <path d="M43 8v10h10" fill="#bfdbfe" />
        <path d="M29 25h16M29 31h12M29 37h8" stroke="#78a4e9" />
        <circle cx="46" cy="44" r="9" fill={`url(#${id}-blue)`} stroke="white" strokeWidth="2" />
        <path d="m42 44 3 3 5-6" stroke="white" strokeWidth="2" />
      </>}
    </g>
  </svg>
}

function SkylineTree({ x, scale = 1 }: { x: number; scale?: number }) {
  return <g transform={`translate(${x} 157) scale(${scale})`}>
    <path d="M-7-14c-12 0-15-13-8-19-5-8 1-17 8-17 0-10 14-12 17-2 9-1 14 8 9 15 9 7 5 22-7 23H-7Z" fill="currentColor" fillOpacity=".07" />
    <path d="M-7-14c-12 0-15-13-8-19-5-8 1-17 8-17 0-10 14-12 17-2 9-1 14 8 9 15 9 7 5 22-7 23H-7ZM0-40V0m0-24-7-6m7 14 8-7M-10 0h20" />
  </g>
}

/** The complete campus illustration stays within its viewBox on mobile as well. */
export function CampusSkyline() {
  const id = useId().replace(/:/g, '')
  const windows = Array.from({ length: 7 }, (_, index) => 220 + index * 25)
  return <svg className="block h-auto max-h-24 w-full text-[#4571c2] md:max-h-none" viewBox="0 -165 1000 370" fill="none" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMax meet">
    <defs>
      <linearGradient id={`${id}-facade`} x1="500" y1="75" x2="500" y2="160" gradientUnits="userSpaceOnUse"><stop stopColor="#f5f9ff" /><stop offset="1" stopColor="#c9ddff" stopOpacity=".8" /></linearGradient>
      <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d9eaff" /><stop offset=".5" stopColor="#a9c9fa" /><stop offset=".51" stopColor="#e7f1ff" /><stop offset="1" stopColor="#c2d9ff" /></linearGradient>
      <radialGradient id={`${id}-ground`}><stop stopColor="#638fd7" stopOpacity=".18" /><stop offset="1" stopColor="#638fd7" stopOpacity="0" /></radialGradient>
    </defs>
    <path d="M61 152C139-4 307-126 500-126S861-4 939 152" fill="#dceaff" opacity=".7" />
    <path d="M108 132C187-9 330-98 500-98S813-9 892 132" stroke="currentColor" strokeOpacity=".24" strokeWidth="1.5" />
    <path d="M167 118C249 14 367-48 500-48s251 62 333 166" stroke="currentColor" strokeOpacity=".23" strokeWidth="1.5" strokeDasharray="4 8" />
    <circle cx="500" cy="-33" r="76" fill="#f5f9ff" stroke="#adc9f5" strokeWidth="1.5" />
    <circle cx="500" cy="-33" r="65" stroke="#c4dafc" strokeWidth="1.5" />
    <path d="M99 127h802M159 85h682M228 39h544M315-9h370" stroke="#7aa4e6" strokeOpacity=".12" />
    <g fill="#2e64d1" stroke="#f1f7ff" strokeWidth="4">
      <circle cx="292" cy="-56" r="7" /><circle cx="747" cy="-24" r="7" />
      <circle cx="183" cy="56" r="5" /><circle cx="835" cy="78" r="5" />
    </g>
    <g fill="none" stroke="#5d8bdc" strokeWidth="2" strokeLinecap="round">
      <path d="M151-38h20m-10-10v20M819-61h20m-10-10v20M735-100h10m-5-5v10" />
      <path d="M237-104h30m-25 8h20M876 15h29m-24 8h19" strokeOpacity=".5" />
    </g>
    <ellipse cx="500" cy="166" rx="430" ry="13" fill={`url(#${id}-ground)`} />
    <g stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      <g opacity=".28" strokeWidth="1"><path d="M252 58h39c5 0 7-9 1-11-1-11-17-12-20-2-7-3-14 2-12 9h-8M704 49h29c7-1 7-10 0-11-3-9-16-8-18 1-6-2-11 2-11 6" /><path d="M340 66h22m-11-5v10M654 38h12m-6-6v12" /></g>
      <g opacity=".7"><SkylineTree x={40} scale={.75} /><SkylineTree x={144} scale={.95} /><SkylineTree x={856} scale={.95} /><SkylineTree x={960} scale={.75} />
        <path d="M92 157v-28l-9 22h18l-9-22M184 157v-28l-9 22h18l-9-22M816 157v-28l-9 22h18l-9-22M908 157v-28l-9 22h18l-9-22M63 157v-12h18v12M918 157v-12h18v12" />
      </g>
      <path d="M202 157V94h206v63m184 0V94h206v63" fill={`url(#${id}-facade)`} />
      <path d="M197 90h211v7H197zM592 90h211v7H592zM204 121h204m184 0h204M204 150h204m184 0h204" strokeOpacity=".72" />
      {windows.map(x => <g key={x} strokeWidth="1.1">{[x, 1000 - x - 9].map(wx => <g key={wx}><path d={`M${wx} 104h9v11h-9zM${wx} 130h9v12h-9z`} fill={`url(#${id}-glass)`} /><path d={`M${wx + 4.5} 104v11m0 15v12`} strokeOpacity=".4" /></g>)}</g>)}
      <path d="M408 157V78h184v79" fill={`url(#${id}-facade)`} />
      <path d="m392 76 108-40 108 40H392Z" fill="#dfebff" strokeWidth="1.8" />
      <path d="m410 71 90-29 90 29H410Z" fill="#f5f9ff" />
      <path d="M398 77h204v7H398zM405 85h190M410 153h180" fill="#cfe1ff" />
      <circle cx="500" cy="59" r="6" fill="#e5efff" /><circle cx="500" cy="59" r="3.7" strokeOpacity=".45" /><path d="M500 56v3l2 1" strokeWidth="1" />
      <path d="M418 89h164v58H418z" strokeOpacity=".35" fill="#b4cff6" fillOpacity=".3" />
      <path d="M487 146v-26a13 13 0 0 1 26 0v26Z" fill={`url(#${id}-glass)`} /><path d="M500 107v38M490 126h20" strokeOpacity=".5" />
      {[429, 457, 485, 513, 541, 569].map(x => <g key={x}><path d={`M${x - 5} 86h10v5h-10zM${x - 3} 91v55h6V91M${x - 5} 146h10v6h-10z`} fill="#edf5ff" /><path d={`M${x} 94v48`} strokeOpacity=".35" strokeWidth=".8" /></g>)}
      <path d="M404 153h192v5H404zM397 158h206v5H397zM390 163h220v5H390z" fill="#d1e2ff" fillOpacity=".6" />
      <path d="M14 158h376m220 0h376M24 169h952M37 176h926" strokeOpacity=".6" />
    </g>
  </svg>
}

/** Subtle decorative grid pattern for the visual panel background. */
export function LoginGrid() {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`login-grid-${id}`} x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0 L0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.08" />
        </pattern>
      </defs>
      <rect width="100" height="100" fill={`url(#login-grid-${id})`} />
    </svg>
  )
}
