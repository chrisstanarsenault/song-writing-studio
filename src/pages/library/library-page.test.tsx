import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { toast } from 'react-toastify'
import { createSong } from '#features/songs/song-data'
import { songsTable } from '#lib/db'
import { PageError } from '#globals/components/page-error/page-error'
import LibraryPage from './library-page'
vi.mock('#features/songs/song-data', () => ({ createSong: vi.fn() }))
vi.mock('react-toastify', () => ({ toast: { error: vi.fn() } }))
beforeEach(async () => {
  vi.clearAllMocks()
  await songsTable.clear()
})
afterEach(() => vi.restoreAllMocks())
function showLibrary() {
  const router = createMemoryRouter([
    { path: '/', element: <LibraryPage />, errorElement: <PageError /> },
    { path: '/song/:songId', element: <h1>Song editor</h1> }
  ])
  render(<RouterProvider router={router} />)
}
test('a failed new-song write shows an error and leaves creation available for retry', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.mocked(createSong).mockRejectedValueOnce(new Error('Storage unavailable')).mockResolvedValueOnce('new-song')
  const user = userEvent.setup()
  showLibrary()
  await user.click(await screen.findByRole('button', { name: 'Create new song' }))
  await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Could not create a song. Please try again.'))
  await user.click(screen.getByRole('button', { name: 'Create new song' }))
  expect(await screen.findByRole('heading', { name: 'Song editor' })).toBeInTheDocument()
})
test('prevents a second song submission while the first is pending', async () => {
  let finish!: (id: string) => void
  vi.mocked(createSong).mockImplementationOnce(
    () =>
      new Promise(resolve => {
        finish = resolve
      })
  )
  const user = userEvent.setup()
  showLibrary()
  const button = await screen.findByRole('button', { name: 'Create new song' })
  await user.click(button)
  expect(button).toBeDisabled()
  await user.click(button)
  expect(createSong).toHaveBeenCalledTimes(1)
  finish('new-song')
  expect(await screen.findByRole('heading', { name: 'Song editor' })).toBeInTheDocument()
})
test('a library query failure reaches the friendly recovery screen', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(songsTable, 'toArray').mockImplementationOnce(() => {
    throw new Error('Read failed')
  })
  showLibrary()
  expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t load this page')
})
