import type { ReactNode } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UploadBackupModal } from './upload-backup-modal'

vi.mock('#globals/components/modal-portal/modal-portal', () => ({
  Modal: ({ children, onClose, isPending }: { children: ReactNode; onClose: () => void; isPending?: boolean }) => (
    <div>
      <button disabled={isPending} onClick={onClose}>
        Close dialog
      </button>
      {children}
    </div>
  )
}))
vi.mock('react-toastify', () => ({ toast: { error: vi.fn() } }))
afterEach(() => vi.restoreAllMocks())
const backup = new File(['{}'], 'my-backup.json', { type: 'application/json' })

test('requires explicit replacement confirmation and cancelling never imports', async () => {
  const user = userEvent.setup()
  const onUpload = vi.fn()
  render(<UploadBackupModal onClose={vi.fn()} onUpload={onUpload} />)
  await user.upload(screen.getByLabelText('Choose a Songwriting Studio JSON backup, or drop it here.'), backup)
  await user.click(screen.getByRole('button', { name: 'Restore backup' }))
  expect(screen.getByRole('heading', { name: 'Replace this workspace?' })).toBeInTheDocument()
  expect(onUpload).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Keep current workspace' }))
  expect(onUpload).not.toHaveBeenCalled()
  expect(screen.getByText('Selected: my-backup.json')).toBeInTheDocument()
})

test('displays the restore error, retains the selected file, and allows retry', async () => {
  const user = userEvent.setup()
  const onUpload = vi
    .fn()
    .mockRejectedValueOnce(new Error('Audio is missing from this backup.'))
    .mockResolvedValueOnce(undefined)
  render(<UploadBackupModal onClose={vi.fn()} onUpload={onUpload} />)
  await user.upload(screen.getByLabelText('Choose a Songwriting Studio JSON backup, or drop it here.'), backup)
  await user.click(screen.getByRole('button', { name: 'Restore backup' }))
  await user.click(screen.getByRole('button', { name: 'Replace workspace' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Audio is missing from this backup.')
  expect(screen.getByText('Selected: my-backup.json')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Restore backup' }))
  await user.click(screen.getByRole('button', { name: 'Replace workspace' }))
  await waitFor(() => expect(onUpload).toHaveBeenCalledTimes(2))
  expect(onUpload).toHaveBeenLastCalledWith(backup)
})

test('blocks file changes, duplicate submissions, and closing while restore is pending', async () => {
  const user = userEvent.setup()
  let finish!: () => void
  const onUpload = vi.fn(
    () =>
      new Promise<void>(resolve => {
        finish = resolve
      })
  )
  const onClose = vi.fn()
  render(<UploadBackupModal onClose={onClose} onUpload={onUpload} />)
  const input = screen.getByLabelText('Choose a Songwriting Studio JSON backup, or drop it here.')
  await user.upload(input, backup)
  await user.click(screen.getByRole('button', { name: 'Restore backup' }))
  await user.click(screen.getByRole('button', { name: 'Replace workspace' }))
  expect(input).toBeDisabled()
  for (const close of screen.getAllByRole('button', { name: 'Close dialog' })) {
    expect(close).toBeDisabled()
    await user.click(close)
  }
  expect(onClose).not.toHaveBeenCalled()
  expect(onUpload).toHaveBeenCalledTimes(1)
  finish()
  await waitFor(() => expect(input).toBeEnabled())
})
