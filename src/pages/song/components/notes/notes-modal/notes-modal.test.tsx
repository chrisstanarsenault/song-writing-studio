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
