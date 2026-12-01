export function downloadFilename(parts: (string | undefined)[], extension: 'pdf' | 'xlsx' | 'csv') {
  const clean = parts.filter(Boolean).map(value => value!
    .replace(/\.(pdf|xlsx|csv)$/i, '')
    .replace(/[<>:"/\\|?*]/g, ' ')
    .split('').map(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127 ? ' ' : char).join('')
    .replace(/\s+/g, ' ').trim().slice(0, 60).trim()).filter(Boolean)
  return `${clean.join(' — ').slice(0, 200).trim() || 'Hujjat'}.${extension}`
}
