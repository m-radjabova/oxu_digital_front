import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import LessonSubstitutionForm from '../src/components/LessonSubstitutionForm'
import type { Lesson, User } from '../src/types'
const { api } = vi.hoisted(() => ({ api: vi.fn() }))
vi.mock('../src/lib/api', () => ({ api }))
const lesson = { id: 'lesson', teacher: { id: 'a', name: 'Asl ustoz' }, subject: { id: 's', name: 'Matematika' }, groups: [], period: 2 } as unknown as Lesson
const teachers = [{ id: 'a', name: 'Asl ustoz', subjectIds: ['s'] }, { id: 'b', name: 'Yangi ustoz', subjectIds: ['s'] }, { id: 'c', name: 'Boshqa fan', subjectIds: ['x'] }] as User[]
it('shows original and substitute teachers and submits the existing backend contract', async () => {
  api.mockResolvedValue({}); const done = vi.fn(); const user = userEvent.setup()
  render(<LessonSubstitutionForm lesson={lesson} teachers={teachers} onDone={done} onBack={() => {}} onBusy={() => {}} />)
  expect(screen.getByText('Asl ustoz')).toBeInTheDocument()
  expect(screen.queryByRole('option', { name: 'Boshqa fan' })).not.toBeInTheDocument()
  await user.selectOptions(screen.getByLabelText('O‘rinbosar'), 'b')
  expect(screen.getByText('Yangi ustoz', { selector: 'strong' })).toBeInTheDocument()
  await user.type(screen.getByLabelText('Almashtirish sababi'), 'Xizmat safari')
  await user.click(screen.getByRole('button', { name: 'Almashtirishni saqlash' }))
  await waitFor(() => expect(done).toHaveBeenCalledOnce())
  expect(api).toHaveBeenCalledWith('/lessons/lesson/substitution', expect.objectContaining({ body: JSON.stringify({ teacherId: 'b', reason: 'Xizmat safari' }) }))
})
it('retains entered values after a scheduling conflict', async () => {
  api.mockRejectedValue(new Error('O‘rinbosar bu vaqtda band.')); const user = userEvent.setup()
  render(<LessonSubstitutionForm lesson={lesson} teachers={teachers} onDone={() => {}} onBack={() => {}} onBusy={() => {}} />)
  await user.selectOptions(screen.getByLabelText('O‘rinbosar'), 'b')
  await user.type(screen.getByLabelText('Almashtirish sababi'), 'Sabab')
  await user.click(screen.getByRole('button', { name: 'Almashtirishni saqlash' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('O‘rinbosar bu vaqtda band.')
  expect(screen.getByLabelText('Almashtirish sababi')).toHaveValue('Sabab')
  expect(screen.getByLabelText('O‘rinbosar')).toHaveValue('b')
})
