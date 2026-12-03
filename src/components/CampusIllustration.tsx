import { useId } from 'react'

const WING_W = 103
const wingXs = [11, 210]
const floorYs = [60, 77, 94] // lentasimon oynalar qatori
const mullionStep = 8.6
const mullions = Array.from({ length: 11 }, (_, i) => +((i + 1) * mullionStep).toFixed(1))

const curtainCols = Array.from({ length: 11 }, (_, i) => 122 + i * 8)
const curtainRows = Array.from({ length: 9 }, (_, i) => 40 + i * 8)

export default function CampusIllustration({
  bg = 'var(--color-sidebar-start)',
  className = 'h-full w-full',
}: {
  bg?: string
  className?: string
}) {
  const uid = useId().replace(/:/g, '')
  const glass = `glass-${uid}`
  const tower = `tower-${uid}`
  const clip = `clip-${uid}`

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 324 128"
      className={className}
      fill="none"
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <linearGradient id={glass} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity=".28" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".08" />
        </linearGradient>
        <linearGradient id={tower} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity=".22" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".05" />
        </linearGradient>
        <clipPath id={clip}>
          <rect x="114" y="30" width="96" height="84" />
        </clipPath>
      </defs>

      {/* Yengil fon to'ri */}
      <g stroke="currentColor" strokeWidth=".5" opacity=".18">
        <path d="M5 30h314M5 62h314M5 94h314" />
        <path d="M162 6v18" />
      </g>

      {/* Yon qanotlar */}
      {wingXs.map((x) => (
        <g key={x}>
          {/* tana */}
          <rect x={x} y="55" width={WING_W} height="59" fill={bg} stroke="currentColor" strokeWidth="1.1" />
          {/* tom soyabon */}
          <rect x={x - 2} y="51" width={WING_W + 4} height="4" rx="1" fill="currentColor" fillOpacity=".85" />
          {/* lentasimon oynalar */}
          {floorYs.map((y) => (
            <rect key={y} x={x + 4} y={y} width={WING_W - 8} height="11" rx="1" fill={`url(#${glass})`} stroke="currentColor" strokeWidth=".6" strokeOpacity=".7" />
          ))}
          {/* mullionlar */}
          <g stroke="currentColor" strokeWidth=".5" opacity=".55">
            {mullions.map((m) => (
              <path key={m} d={`M${x + 4 + m} 60v45`} />
            ))}
          </g>
          {/* qavat plitalari */}
          <g stroke="currentColor" strokeWidth=".9" opacity=".6">
            <path d={`M${x} 73h${WING_W}M${x} 90h${WING_W}M${x} 107h${WING_W}`} />
          </g>
          {/* yer osti soyasi */}
          <rect x={x} y="108" width={WING_W} height="6" fill="currentColor" fillOpacity=".12" />
        </g>
      ))}

      {/* Markaziy shisha minora */}
      <g>
        <rect x="114" y="30" width="96" height="84" fill={bg} />
        <rect x="114" y="30" width="96" height="84" fill={`url(#${tower})`} stroke="currentColor" strokeWidth="1.2" />

        <g clipPath={`url(#${clip})`}>
          {/* diagonal akslar */}
          <path d="M114 114 L170 30 H186 L130 114Z" fill="currentColor" opacity=".09" />
          <path d="M150 114 L206 30 H214 L158 114Z" fill="currentColor" opacity=".06" />
          {/* curtain wall to'ri */}
          <g stroke="currentColor" strokeWidth=".5" opacity=".5">
            {curtainCols.map((x) => (
              <path key={x} d={`M${x} 34V114`} />
            ))}
            {curtainRows.map((y) => (
              <path key={y} d={`M114 ${y}H210`} />
            ))}
          </g>
        </g>

        {/* tepa parapet va antenna */}
        <rect x="111" y="26" width="102" height="4" rx="1" fill="currentColor" fillOpacity=".9" />
        <path d="M162 26V8" stroke="currentColor" strokeWidth="1" />
        <circle cx="162" cy="7" r="1.6" fill="currentColor" />
      </g>

      {/* Kirish: soyabon + eshik */}
      <g>
        <rect x="142" y="86" width="40" height="3" rx="1" fill="currentColor" />
        <rect x="148" y="89" width="28" height="25" fill={bg} stroke="currentColor" strokeWidth=".9" />
        <rect x="149" y="90" width="13" height="24" fill={`url(#${glass})`} />
        <rect x="162" y="90" width="13" height="24" fill={`url(#${glass})`} />
        <path d="M162 90v24" stroke="currentColor" strokeWidth=".7" />
        {/* zinapoya */}
        <path d="M144 114h36M146 116h32" stroke="currentColor" strokeWidth=".8" opacity=".6" />
      </g>

      {/* Butalar */}
      <g fill="currentColor">
        <circle cx="126" cy="110" r="4.5" opacity=".28" />
        <circle cx="134" cy="111" r="3.5" opacity=".2" />
        <circle cx="198" cy="110" r="4.5" opacity=".28" />
        <circle cx="190" cy="111" r="3.5" opacity=".2" />
      </g>

      {/* Yer chizig'i */}
      <path d="M4 114h316" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M0 119.5h324" stroke="currentColor" strokeWidth=".7" opacity=".35" />
      <path d="M20 123h284" stroke="currentColor" strokeWidth=".5" opacity=".2" />
    </svg>
  )
}