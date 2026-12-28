import { expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RecordingDetails } from '#globals/types/global-types'
import { RecordingCard } from './recording-card'
vi.mock('dexie-react-hooks', () => ({ useLiveQuery: () => ({ status: 'success', recordingAudio: null }) }))
vi.mock('#pages/song/components/recordings/audio-bar-player/audio-bar-player', () => ({ AudioBarPlayer: () => null }))
test('keeps recording rename and delete available when audio is missing', async () => {
  const user = userEvent.setup()
  const recording: RecordingDetails = {
    id: 'take',
    songId: 'song',
    sectionId: null,
    name: 'Take',
    source: 'recorded',
    mimeType: 'audio/webm',
    durationSeconds: 1,
    createdAt: '2026-01-01',
    lastEdited: '2026-01-01'
  }
  const remove = vi.fn(),
    rename = vi.fn()
  render(
    <RecordingCard recording={recording} sectionTitle="Entire song" handleOnRemove={remove} handleOnEdit={rename} />
  )
  expect(screen.getByRole('alert')).toHaveTextContent('Audio is missing')
  await user.click(screen.getByRole('button', { name: 'Rename' }))
  await user.click(screen.getByRole('button', { name: 'Delete' }))
  expect(rename).toHaveBeenCalledWith('take', 'Take')
  expect(remove).toHaveBeenCalledWith('take')
})
