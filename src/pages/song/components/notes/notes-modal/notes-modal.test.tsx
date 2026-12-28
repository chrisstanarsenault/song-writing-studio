import type { ReactNode } from 'react'
import { expect, test, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'react-toastify'

import { NotesModal } from './notes-modal'

vi.mock('#globals/components/modal-portal/modal-portal', () => ({
  Modal: ({ children }: { children: ReactNode }) => <div>{children}</div>
}))

vi.mock('react-toastify', () => ({
  toast: {
    error: vi.fn()
  }
}))

test('preserves note input and allows retry after saving fails', async () => {
  const user = userEvent.setup()

  const onSave = vi.fn().mockRejectedValueOnce(new Error('Database unavailable')).mockResolvedValueOnce(undefined)

  render(<NotesModal mode="create" onSave={onSave} onEdit={vi.fn()} onClose={vi.fn()} />)

  const nameInput = screen.getByRole('textbox', { name: 'Name' })
  const contentInput = screen.getByRole('textbox', { name: 'Content' })

  await user.type(nameInput, 'Chorus idea')
  await user.type(contentInput, 'Try a higher melody.')

  await user.click(screen.getByRole('button', { name: 'Create note' }))

  await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Failed to save note. Please try again.'))

  expect(nameInput).toHaveValue('Chorus idea')
  expect(contentInput).toHaveValue('Try a higher melody.')

  const retryButton = await screen.findByRole('button', { name: 'Create note' })

  expect(retryButton).toBeEnabled()

  await user.click(retryButton)

  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2))

  expect(onSave).toHaveBeenCalledWith({
    name: 'Chorus idea',
    content: 'Try a higher melody.'
  })
})

test('disables note fields while saving and keeps the draft after a failed save', async () => {
  const user = userEvent.setup()
  let fail!: (reason: Error) => void
  const save = vi.fn(
    () =>
      new Promise<void>((_, reject) => {
        fail = reject
      })
  )
  const onClose = vi.fn()
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  render(<NotesModal mode="create" onSave={save} onEdit={vi.fn()} onClose={onClose} />)
  const name = screen.getByRole('textbox', { name: 'Name' })
  const content = screen.getByRole('textbox', { name: 'Content' })
  await user.type(name, 'Note')
  await user.type(content, 'Keep this content')
  await user.click(screen.getByRole('button', { name: 'Create note' }))
  expect(name).toBeDisabled()
  expect(content).toBeDisabled()
  fail(new Error('Save failed'))
  await waitFor(() => expect(name).toBeEnabled())
  expect(content).toHaveValue('Keep this content')
  expect(onClose).not.toHaveBeenCalled()
  log.mockRestore()
})
