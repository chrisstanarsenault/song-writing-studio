import type { ReactNode } from 'react'
import { expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LyricSectionModal } from './lyric-section-modal'
vi.mock('#globals/components/modal-portal/modal-portal', () => ({
  Modal: ({ children, onClose, isPending }: { children: ReactNode; onClose: () => void; isPending?: boolean }) => (
    <div>
      <button onClick={onClose} disabled={isPending}>
        Close dialog
      </button>
      {children}
    </div>
  )
}))
test('closing an untouched new section does not ask to discard changes', async () => {
  const user = userEvent.setup(),
    onClose = vi.fn()
  render(<LyricSectionModal mode="create" sectionDetails={{}} onClose={onClose} onSave={vi.fn()} />)
  await user.click(screen.getByRole('button', { name: 'Close dialog' }))
  expect(onClose).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole('heading', { name: 'Discard section' })).not.toBeInTheDocument()
})
test('supports repeated chords and removes only the selected occurrence', async () => {
  const user = userEvent.setup(),
    onSave = vi.fn().mockResolvedValue(undefined)
  render(
    <LyricSectionModal
      mode="edit"
      sectionDetails={{ id: 'verse', title: 'Verse', lyrics: 'Lyrics', chords: ['G', 'D', 'G'] }}
      onClose={vi.fn()}
      onSave={onSave}
    />
  )
  await user.click(screen.getByRole('button', { name: 'Remove G chord at position 1' }))
  expect(screen.getAllByText('G')).toHaveLength(1)
  await user.click(screen.getByRole('button', { name: 'Update section' }))
  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ chords: ['D', 'G'], id: 'verse' }))
})
