import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import NbPage from '../src/pages/NbPage'
const { api } = vi.hoisted(() => ({ api: vi.fn() }))
vi.mock('../src/lib/api', () => ({ api, apiDownload: vi.fn() }))
vi.mock('../src/hooks/useAuth', () => ({ default: () => ({ user: { id: 'teacher', role: 'teacher' } }) }))
it('submits the topic and PDF together', async () => {
  api.mockReset()
  api.mockImplementation((path: string) => path === '/nb' ? Promise.resolve({ departments: [{ id: 'd', name: 'Kafedra' }], subjects: [{ id: 's', name: 'Matematika', code: 'MAT', departmentId: 'd', direction: 'Yo‘nalish', hours: { lecture: 4 } }], teachers: [], assignments: [], topics: [], resources: [] }) : Promise.resolve({}))
  const user = userEvent.setup()
  render(<MemoryRouter><NbPage /></MemoryRouter>)
  await screen.findByRole('button', { name: 'Mavzularni boshqarish' })
  await user.click(screen.getByRole('button', { name: 'Mavzularni boshqarish' }))
  await user.click(screen.getByRole('button', { name: 'Mavzu qo‘shish' }))
  const dialog = screen.getByRole('dialog')
  await user.selectOptions(within(dialog).getByLabelText('Mashg‘ulot turi'), 'lecture')
  await user.type(within(dialog).getByLabelText('Mavzu nomi'), 'Birinchi mavzu')
  await user.type(within(dialog).getByLabelText('Resurs nomi'), 'Dars materiali')
  await user.upload(within(dialog).getByLabelText('PDF faylni tanlang'), new File(['%PDF-test'], 'material.pdf', { type: 'application/pdf' }))
  expect((within(dialog).getByLabelText('PDF faylni tanlang') as HTMLInputElement).files?.length).toBe(1)
  fireEvent.submit(within(dialog).getByRole('button', { name: 'Mavzu va resursni saqlash' }).closest('form')!)
  await waitFor(() => expect(api).toHaveBeenCalledWith('/nb/topics', expect.objectContaining({ method: 'POST', body: expect.any(String) })))
  const payload = JSON.parse(api.mock.calls.find(([path]) => path === '/nb/topics')![1].body)
  expect(payload).toMatchObject({ subjectId: 's', name: 'Birinchi mavzu', lessonType: 'lecture', resource: { title: 'Dars materiali', pdf: 'JVBERi10ZXN0' } })
  expect(api.mock.calls.some(([path]) => path === '/nb/resources')).toBe(false)
})
