import { StrictMode, useState } from 'react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Modal from '../src/components/ui/Modal'

function Example({ autoFocus = false }: { autoFocus?: boolean }) {
  const [open, setOpen] = useState(false)
  const [nested, setNested] = useState(false)
  return <>
    <button onClick={() => setOpen(true)}>Open</button>
    <Modal open={open} onClose={() => setOpen(false)} title="Parent">
      <input aria-label="Input" autoFocus={autoFocus} />
      <button onClick={() => setNested(true)}>Nested</button>
      <Modal open={nested} onClose={() => setNested(false)} title="Child">
        <button>Child action</button>
      </Modal>
    </Modal>
  </>
}

describe('Modal keyboard behavior', () => {
  it('opens, focuses the dialog, closes with Escape and restores the trigger', async () => {
    const user = userEvent.setup()
    render(<StrictMode><Example /></StrictMode>)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await user.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Parent' })
    await waitFor(() => expect(dialog).toHaveFocus())
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it('preserves autofocus and restores focus to the parent after closing the child', async () => {
    const user = userEvent.setup()
    render(<Example autoFocus />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('textbox', { name: 'Input' })).toHaveFocus()
    const nested = screen.getByRole('button', { name: 'Nested' })
    await user.click(nested)
    const child = screen.getByRole('dialog', { name: 'Child' })
    expect(within(child).getByRole('button', { name: 'Child action' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Child' })).not.toBeInTheDocument())
    expect(screen.getByRole('dialog', { name: 'Parent' })).toBeInTheDocument()
    expect(nested).toHaveFocus()
  })

  it('keeps Tab and Shift+Tab inside the modal', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    const dialog = screen.getByRole('dialog', { name: 'Parent' })
    await user.tab({ shift: true })
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
    await user.tab()
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
  })
})
