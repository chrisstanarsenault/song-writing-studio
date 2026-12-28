import type { ReactNode } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RecordingModal } from './recording-modal'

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
class Recorder {
  static current: Recorder
  state = 'inactive'
  mimeType = 'audio/webm'
  ondataavailable: ((event: { data: Blob }) => void) | null = null
  onstop: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor() {
    Recorder.current = this
  }
  start() {
    this.state = 'recording'
  }
  stop() {
    this.state = 'inactive'
  }
  finish() {
    this.state = 'inactive'
    this.ondataavailable?.({ data: new Blob(['audio fixture'], { type: this.mimeType }) })
    this.onstop?.()
  }
}
const stopTrack = vi.fn()
const stream = { getTracks: () => [{ stop: stopTrack }] }
const getUserMedia = vi.fn()
const createUrl = vi.fn(() => 'blob:preview')
const revokeUrl = vi.fn()
const originalMedia = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices')
const originalCreate = Object.getOwnPropertyDescriptor(URL, 'createObjectURL')
const originalRevoke = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL')
beforeEach(() => {
  vi.clearAllMocks()
  getUserMedia.mockResolvedValue(stream)
  vi.stubGlobal('MediaRecorder', Recorder)
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } })
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createUrl })
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeUrl })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  if (originalMedia) Object.defineProperty(navigator, 'mediaDevices', originalMedia)
  else Reflect.deleteProperty(navigator, 'mediaDevices')
  if (originalCreate) Object.defineProperty(URL, 'createObjectURL', originalCreate)
  else Reflect.deleteProperty(URL, 'createObjectURL')
  if (originalRevoke) Object.defineProperty(URL, 'revokeObjectURL', originalRevoke)
  else Reflect.deleteProperty(URL, 'revokeObjectURL')
})

test.each([false, true])('recovers a preview after an automatic stop, with recorder error %s', async interrupted => {
  const user = userEvent.setup()
  const save = vi.fn().mockResolvedValue(undefined)
  render(<RecordingModal songId="song" sectionId="verse" onClose={vi.fn()} handleSubmit={save} />)
  await user.click(screen.getByRole('button', { name: 'Start Recording' }))
  await screen.findByRole('button', { name: 'Recording...' })
  act(() => {
    if (interrupted) Recorder.current.onerror?.()
    Recorder.current.finish()
  })
  expect(stopTrack).toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Save Recording' })).toBeEnabled()
  await user.click(screen.getByRole('button', { name: 'Save Recording' }))
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ songId: 'song', sectionId: 'verse', blob: expect.any(Blob), mimeType: 'audio/webm' })
    )
  )
})

test('stops a permission request that resolves after the modal is unmounted', async () => {
  let grant!: (value: typeof stream) => void
  getUserMedia.mockImplementationOnce(
    () =>
      new Promise(resolve => {
        grant = resolve
      })
  )
  const user = userEvent.setup()
  const view = render(<RecordingModal songId="song" sectionId={null} onClose={vi.fn()} handleSubmit={vi.fn()} />)
  await user.click(screen.getByRole('button', { name: 'Start Recording' }))
  view.unmount()
  await act(async () => {
    grant(stream)
  })
  expect(stopTrack).toHaveBeenCalled()
  expect(createUrl).not.toHaveBeenCalled()
})

test('unmount during stopping stops capture and prevents late preview URL creation', async () => {
  const user = userEvent.setup()
  const view = render(<RecordingModal songId="song" sectionId={null} onClose={vi.fn()} handleSubmit={vi.fn()} />)
  await user.click(screen.getByRole('button', { name: 'Start Recording' }))
  await screen.findByRole('button', { name: 'Recording...' })
  await user.click(screen.getByRole('button', { name: 'Stop' }))
  view.unmount()
  Recorder.current.finish()
  expect(stopTrack).toHaveBeenCalled()
  expect(createUrl).not.toHaveBeenCalled()
})

test('locks closing and input during save, then retains the preview for retry on failure', async () => {
  const user = userEvent.setup()
  let reject!: (reason: Error) => void
  const save = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<void>((_, fail) => {
          reject = fail
        })
    )
    .mockResolvedValue(undefined)
  const onClose = vi.fn()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  render(<RecordingModal songId="song" sectionId={null} onClose={onClose} handleSubmit={save} />)
  await user.click(screen.getByRole('button', { name: 'Start Recording' }))
  await screen.findByRole('button', { name: 'Recording...' })
  act(() => Recorder.current.finish())
  await user.click(screen.getByRole('button', { name: 'Save Recording' }))
  expect(screen.getByLabelText('Recording name')).toBeDisabled()
  const close = screen.getByRole('button', { name: 'Close dialog' })
  expect(close).toBeDisabled()
  await user.click(close)
  expect(onClose).not.toHaveBeenCalled()
  await act(async () => reject(new Error('Save failed')))
  const retry = await screen.findByRole('button', { name: 'Save Recording' })
  expect(retry).toBeEnabled()
  await user.click(retry)
  expect(save).toHaveBeenCalledTimes(2)
})
