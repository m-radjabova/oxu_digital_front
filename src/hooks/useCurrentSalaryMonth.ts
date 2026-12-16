import { useEffect, useState } from 'react'

function currentMonth() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit' }).formatToParts(new Date())
  return `${parts.find(part => part.type === 'year')?.value}-${parts.find(part => part.type === 'month')?.value}`
}

export default function useCurrentSalaryMonth() {
  const [current, setCurrent] = useState(currentMonth)
  const [month, setMonth] = useState(currentMonth)
  useEffect(() => {
    let previous = currentMonth()
    function update() {
      const next = currentMonth()
      if (next === previous) return
      const old = previous
      previous = next
      setCurrent(next)
      setMonth(value => value === old ? next : value)
    }
    update()
    const timer = window.setInterval(update, 60000)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('focus', update)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', update); window.removeEventListener('focus', update) }
  }, [])
  return { current, month, setMonth }
}
