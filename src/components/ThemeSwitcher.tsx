import { type ReactNode, useCallback, useLayoutEffect, useRef, useState } from 'react'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import SettingsBrightnessRoundedIcon from '@mui/icons-material/SettingsBrightnessRounded'
import useTheme from '../hooks/useTheme'
import type { ThemePreference } from '../context/ThemeContext'

const OPTIONS: { value: ThemePreference; label: string; shortLabel: string; icon: ReactNode }[] = [
  { value: 'light', label: 'Kunduzgi', shortLabel: 'Kun', icon: <LightModeRoundedIcon sx={{ fontSize: 15 }} /> },
  { value: 'dark', label: 'Tungi', shortLabel: 'Tun', icon: <DarkModeRoundedIcon sx={{ fontSize: 15 }} /> },
  { value: 'system', label: 'Tizim', shortLabel: 'Tizim', icon: <SettingsBrightnessRoundedIcon sx={{ fontSize: 15 }} /> },
]

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300'

/**
 * Headerdagi tezkor almashtirgich.
 * Ikonkalar fade + rotate + scale bilan silliq almashadi,
 * atrofida yumshoq glow paydo bo'ladi.
 */
export default function ThemeToggleButton({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const label = isDark ? 'Kunduzgi rejimga o‘tish' : 'Tungi rejimga o‘tish'

  return (
    <button
      type="button"
      className={`group relative grid place-items-center overflow-hidden rounded-xl transition-all duration-200 active:scale-95 ${focusRing} ${className}`}
      aria-label={label}
      title={label}
      onClick={toggleTheme}
    >
      {/* Yumshoq glow — dark/light holatiga qarab rang o'zgaradi */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${
          isDark
            ? 'bg-gradient-to-br from-brand-500/10 to-sky-500/10'
            : 'bg-gradient-to-br from-amber-200/20 to-orange-200/20'
        }`}
      />

      {/* Light icon */}
      <LightModeRoundedIcon
        sx={{ fontSize: 19 }}
        className={`theme-keep-transition absolute text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.35)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
          isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
        }`}
      />
      {/* Dark icon */}
      <DarkModeRoundedIcon
        sx={{ fontSize: 18 }}
        className={`theme-keep-transition absolute text-slate-700 drop-shadow-[0_0_6px_rgba(30,41,59,0.25)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
          isDark ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
        }`}
      />
    </button>
  )
}

/**
 * Kunduzgi / Tungi / Tizim tanlovi.
 * Faol tanlov ustida silliq siljiydigan indicator (sliding pill).
 */
export function ThemeSegmented({ className = '' }: { className?: string }) {
  const { preference, setPreference } = useTheme()
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false })

  const activeIndex = OPTIONS.findIndex((option) => option.value === preference)

  // Indicator pozitsiyasini faol tugmaga qarab hisoblash
  const syncIndicator = useCallback(() => {
    const container = containerRef.current
    const activeButton = buttonRefs.current[activeIndex]
    if (!container || !activeButton) return
    const containerRect = container.getBoundingClientRect()
    const buttonRect = activeButton.getBoundingClientRect()
    setIndicator({
      left: buttonRect.left - containerRect.left,
      width: buttonRect.width,
      ready: true,
    })
  }, [activeIndex])

  // Renderdan keyin va resize'da qayta hisoblash
  useLayoutEffect(() => {
    syncIndicator()
  }, [syncIndicator])

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(syncIndicator)
    observer.observe(container)
    return () => observer.disconnect()
  }, [syncIndicator])

  return (
    <div
      ref={containerRef}
      className={`relative grid grid-cols-3 gap-1 rounded-xl bg-slate-100/90 p-1 ring-1 ring-slate-200/60 ${className}`}
      role="radiogroup"
      aria-label="Ko‘rinish rejimi"
    >
      {/* Sliding indicator */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1 bottom-1 rounded-lg bg-surface shadow-[0_2px_8px_-2px_var(--shadow-ink-soft)] ring-1 ring-slate-200/70 transition-all duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none ${
          indicator.ready ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          left: indicator.left,
          width: indicator.width,
        }}
      />

      {OPTIONS.map((option, index) => {
        const active = preference === option.value
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el
            }}
            type="button"
            role="radio"
            aria-checked={active}
            title={option.label}
            className={`relative z-10 flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors duration-200 ${focusRing} ${
              active
                ? 'text-brand-700'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            onClick={() => setPreference(option.value)}
          >
            <span
              className={`transition-transform duration-300 motion-reduce:transition-none ${
                active ? 'scale-110' : 'scale-100'
              }`}
            >
              {option.icon}
            </span>
            <span className="hidden sm:inline">{option.label}</span>
            <span className="sm:hidden">{option.shortLabel}</span>
          </button>
        )
      })}
    </div>
  )
}