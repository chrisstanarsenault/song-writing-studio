import { beforeEach, expect, test, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AudioBarPlayer } from './audio-bar-player'
const player = vi.hoisted(() => ({ loadBlob: vi.fn(), playPause: vi.fn(), on: vi.fn(() => () => {}) }))
vi.mock('@wavesurfer/react', () => ({ useWavesurfer: () => ({ wavesurfer: player, isReady: true, isPlaying: false }) }))
beforeEach(() => {
  vi.clearAllMocks()
  player.loadBlob.mockReset().mockResolvedValue(undefined)
  player.playPause.mockReset().mockResolvedValue(undefined)
})
test('shows decode failures and reloads the Blob when retrying', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const user = userEvent.setup()
  player.loadBlob.mockRejectedValueOnce(new Error('Decode failed'))
  render(<AudioBarPlayer audioBlob={new Blob(['fixture'])} handleOnDurationChange={vi.fn()} />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load this audio')
  expect(screen.getByRole('button', { name: 'Play' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Retry audio' }))
  await waitFor(() => expect(player.loadBlob).toHaveBeenCalledTimes(2))
  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  log.mockRestore()
})
test('catches rejected playback and provides recovery instead of an unhandled promise', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const user = userEvent.setup()
  player.playPause.mockRejectedValueOnce(new Error('Playback refused'))
  render(<AudioBarPlayer audioBlob={new Blob(['fixture'])} handleOnDurationChange={vi.fn()} />)
  await user.click(screen.getByRole('button', { name: 'Play' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not play this audio')
  log.mockRestore()
})
