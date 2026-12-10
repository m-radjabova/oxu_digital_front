import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import MobileTabBar from '../src/components/layout/MobileTabBar'
import { Table, Th, Td, Tr } from '../src/components/ui/Table'

describe('Shared navigation and tables', () => {
  it('keeps table headings and data accessible inside a keyboard-focusable region', () => {
    render(<Table caption="Test jadval"><thead><tr><Th>Ism</Th></tr></thead><tbody><Tr><Td>Namuna</Td></Tr></tbody></Table>)
    const region = screen.getByRole('region', { name: 'Test jadval' })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(region).toHaveAccessibleDescription('Jadvalni yon tomonga surib ko‘ring.')
    expect(screen.getByRole('columnheader', { name: 'Ism' })).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Namuna' })).toBeInTheDocument()
  })

  it('marks the current student destination and retains the menu control', () => {
    render(<MemoryRouter initialEntries={['/student/schedule']}><MobileTabBar role="student" onMenu={vi.fn()} /></MemoryRouter>)
    expect(screen.getByRole('link', { name: 'Jadval' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'To‘liq menyuni ochish' })).toBeInTheDocument()
  })
})
