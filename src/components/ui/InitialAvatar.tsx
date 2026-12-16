const tones = [
  'border-brand-100 bg-brand-50 text-brand-700',
  'border-emerald-100 bg-emerald-50 text-emerald-700',
  'border-indigo-100 bg-indigo-50 text-indigo-700',
  'border-amber-100 bg-amber-50 text-amber-800',
]

/** Decorative identity marker beside an already visible user name. */
export default function InitialAvatar({ name, identity, size = 'md' }: { name: string; identity?: string; size?: 'sm' | 'md' }) {
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => Array.from(part)[0]).join('').toLocaleUpperCase('uz-UZ') || '—'
  const seed = Array.from(identity || name).reduce((sum, char) => (sum * 31 + char.codePointAt(0)!) >>> 0, 0)
  return <span aria-hidden="true" className={`inline-grid shrink-0 place-items-center rounded-full border text-xs font-semibold ${size === 'sm' ? 'size-8' : 'size-9'} ${tones[seed % tones.length]}`}>{initials}</span>
}
