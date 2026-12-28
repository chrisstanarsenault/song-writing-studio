import type { ReactNode } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Song, NotesDetails, RecordingDetails, RecordingFormInput } from '#globals/types/global-types'
import { addNote } from '#features/notes/notes-data'
import { addRecording } from '#features/recordings/recording-data'
import { MobileSongLayout } from './mobile-song-layout'

vi.mock('#features/notes/notes-data', () => ({
  addNote: vi.fn().mockResolvedValue(undefined),
  updateNote: vi.fn(),
  deleteNote: vi.fn()
}))
vi.mock('#features/recordings/recording-data', () => ({
  addRecording: vi.fn().mockResolvedValue(undefined),
  updateRecording: vi.fn(),
  deleteRecording: vi.fn()
}))
vi.mock('#globals/components/modal-portal/modal-portal', () => ({
  Modal: ({ children }: { children: ReactNode }) => <div>{children}</div>
}))
vi.mock('./components/mobile-lyrics-section/mobile-lyrics-section', () => ({
  MobileLyricsSection: () => <p>Lyrics workspace</p>
}))
vi.mock('#pages/song/components/recordings/recording-card/recording-card', () => ({
  RecordingCard: ({ recording }: { recording: RecordingDetails }) => <h2>{recording.name}</h2>
}))
vi.mock('#pages/song/components/recordings/recording-modal/recording-modal', () => ({
  RecordingModal: ({
    songId,
    sectionId,
    handleSubmit
  }: {
    songId: string
    sectionId: string | null
    handleSubmit: (input: RecordingFormInput) => Promise<void>
  }) => (
    <button
      onClick={() =>
        handleSubmit({
          songId,
          sectionId,
          name: 'New take',
          source: 'recorded',
          mimeType: 'audio/webm',
          durationSeconds: 1,
          blob: new Blob(['audio'])
        })
      }
    >
      Save test recording
    </button>
  )
}))
const now = '2026-01-01T00:00:00.000Z'
const song: Song = {
  id: 'song-1',
  title: 'Test song',
  status: 'Idea',
  tags: [],
  takes: 0,
  songKey: null,
  bpm: null,
  tuning: null,
  notes: null,
  archivedAt: null,
  createdAt: now,
  lastEdited: now,
  sections: ['a', 'b'].map(id => ({
    id,
    title: `Section ${id}`,
    lyrics: '',
    chords: [],
    createdAt: now,
    lastEdited: now
  }))
}
const notes: NotesDetails[] = ['a', 'b', null].map(sectionId => ({
  id: `note-${sectionId}`,
  songId: song.id,
  sectionId,
  name: `Note ${sectionId ?? 'whole'}`,
  content: 'An idea',
  createdAt: now,
  lastEdited: now
}))
const recordings: RecordingDetails[] = ['a', 'b', null].map(sectionId => ({
  id: `take-${sectionId}`,
  songId: song.id,
  sectionId,
  name: `Take ${sectionId ?? 'whole'}`,
  source: 'recorded',
  mimeType: 'audio/webm',
  durationSeconds: 1,
  createdAt: now,
  lastEdited: now
}))
function renderLayout() {
  render(
    <MobileSongLayout
      song={song}
      recordingsResult={recordings}
      notesResult={notes}
      onMoveDown={vi.fn()}
      onMoveUp={vi.fn()}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
      onAddSection={vi.fn()}
    />
  )
}
beforeEach(() => vi.clearAllMocks())

test('shares the section filter across recordings and notes, including all sections', async () => {
  const user = userEvent.setup()
  renderLayout()
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  await user.click(screen.getByRole('tab', { name: 'Recordings' }))
  expect(screen.getByRole('heading', { name: 'Take whole' })).toBeInTheDocument()
  await user.selectOptions(screen.getByRole('combobox', { name: 'Show items for:' }), 'a')
  expect(screen.getByRole('heading', { name: 'Take a' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Take b' })).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Take whole' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('tab', { name: 'Notes' }))
  expect(screen.getByRole('combobox')).toHaveValue('a')
  expect(screen.getByRole('heading', { name: 'Note a' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Note b' })).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Note whole' })).not.toBeInTheDocument()
  await user.selectOptions(screen.getByRole('combobox'), '')
  for (const name of ['Note a', 'Note b', 'Note whole'])
    expect(screen.getByRole('heading', { name })).toBeInTheDocument()
  await user.click(screen.getByRole('tab', { name: 'Recordings' }))
  expect(screen.getByRole('combobox')).toHaveValue('')
  for (const name of ['Take a', 'Take b', 'Take whole'])
    expect(screen.getByRole('heading', { name })).toBeInTheDocument()
})

test.each(['a', null])('creates notes and recordings with the selected association %s', async sectionId => {
  const user = userEvent.setup()
  renderLayout()
  await user.click(screen.getByRole('tab', { name: 'Notes' }))
  if (sectionId) await user.selectOptions(screen.getByRole('combobox'), sectionId)
  await user.click(screen.getByRole('button', { name: 'Add Note' }))
  await user.type(screen.getByRole('textbox', { name: 'Name' }), 'New note')
  await user.type(screen.getByRole('textbox', { name: 'Content' }), 'An idea')
  await user.click(screen.getByRole('button', { name: 'Create note' }))
  await waitFor(() =>
    expect(addNote).toHaveBeenCalledWith({ name: 'New note', content: 'An idea', songId: song.id, sectionId })
  )
  await user.click(screen.getByRole('tab', { name: 'Recordings' }))
  await user.click(screen.getByRole('button', { name: 'Record idea' }))
  await user.click(screen.getByRole('button', { name: 'Save test recording' }))
  await waitFor(() =>
    expect(addRecording).toHaveBeenCalledWith(expect.objectContaining({ songId: song.id, sectionId }))
  )
})
