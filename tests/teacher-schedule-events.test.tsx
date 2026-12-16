import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import TeacherSchedule from '../src/components/TeacherSchedule'
import { startOfWeek, tashkentWallTime, toDateKey } from '../src/utils/date'

vi.mock('../src/hooks/useLessons', () => ({ useLessons: () => ({ data: [], isLoading: false, error: '', refresh: vi.fn() }) }))
vi.mock('../src/hooks/useAttendanceStatuses', () => ({ useAttendanceStatuses: () => ({ data: [] }) }))
vi.mock('../src/lib/realtime', () => ({ subscribeToRealtime: () => () => {} }))
vi.mock('../src/lib/api', () => ({ api: vi.fn() }))
import { api } from '../src/lib/api'

it('shows the teacher’s scheduled event in the weekly timetable', async () => {
  vi.mocked(api).mockResolvedValue([{ id: 'event', title: 'Ilmiy tadbir', date: toDateKey(startOfWeek(tashkentWallTime())), type: 'conference', period: 2 }])
  render(<MemoryRouter><TeacherSchedule /></MemoryRouter>)
  expect(await screen.findByText('Ilmiy tadbir')).toBeInTheDocument()
  expect(screen.getByText('Tadbir · 2-para')).toBeInTheDocument()
})
