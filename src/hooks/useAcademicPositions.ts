import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api'
import { subscribeToRealtime } from '../lib/realtime'
import type { Position } from '../utils/academicPositions'
export default function useAcademicPositions() {
  const [items, setItems] = useState<Position[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => setRevision(v => v + 1), [])
  useEffect(() => {
    const controller = new AbortController()
    api<Position[]>('/academic-positions', { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) { setItems(data); setError(''); setLoading(false) } })
      .catch(e => { if (!controller.signal.aborted) { setError(e.message); setLoading(false) } })
    return () => controller.abort()
  }, [revision])
  useEffect(() => subscribeToRealtime(event => { if (event.type === 'employment:changed' || event.type === 'reconnected') refresh() }), [refresh])
  return { items, loading, error, refresh }
}
