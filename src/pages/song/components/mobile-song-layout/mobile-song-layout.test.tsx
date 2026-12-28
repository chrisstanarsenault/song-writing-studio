import type { ReactNode } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Song, NotesDetails, RecordingDetails, RecordingFormInput } from '#globals/types/global-types'
import { toast } from 'react-toastify'
import { addNote, deleteNote } from '#features/notes/notes-data'
import { addRecording, deleteRecording } from '#features/recordings/recording-data'
import { MobileSongLayout } from './mobile-song-layout'

vi.mock('react-toastify', () => ({ toast: { error: vi.fn() } }))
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
  RecordingCard: ({ recording, handleOnRemove }: { recording: RecordingDetails; handleOnRemove: () => void }) => (
    <div>
      <h2>{recording.name}</h2>
      <button onClick={handleOnRemove}>Delete {recording.name}</button>
    </div>
  )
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
      recordingsResult={{ status: 'success', items: recordings }}
      notesResult={{ status: 'success', items: notes }}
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

test('arrow keys move focus and selection between named tab panels', async () => {
  const user = userEvent.setup()
  renderLayout()
  screen.getByRole('tab', { name: 'Lyrics' }).focus()
  await user.keyboard('{ArrowRight}')
  expect(screen.getByRole('tab', { name: 'Recordings' })).toHaveFocus()
  expect(screen.getByRole('tabpanel', { name: 'Recordings' })).toBeInTheDocument()
  await user.keyboard('{End}')
  expect(screen.getByRole('tab', { name: 'Notes' })).toHaveFocus()
  await user.keyboard('{Home}')
  expect(screen.getByRole('tab', { name: 'Lyrics' })).toHaveFocus()
})
test('distinguishes attachment loading and failures from empty results', async () => {
  const user = userEvent.setup()
  render(
    <MobileSongLayout
      song={song}
      recordingsResult={undefined}
      notesResult={{ status: 'error' }}
      onMoveDown={vi.fn()}
      onMoveUp={vi.fn()}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
      onAddSection={vi.fn()}
    />
  )
  await user.click(screen.getByRole('tab', { name: 'Recordings' }))
  expect(screen.getByRole('status')).toHaveTextContent('Loading recordings')
  expect(screen.queryByText('No recordings found')).not.toBeInTheDocument()
  await user.click(screen.getByRole('tab', { name: 'Notes' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t load notes')
  expect(screen.queryByText('No notes found')).not.toBeInTheDocument()
})

test.each(['Notes', 'Recordings'])('keeps %s deletion open after failure and allows retry', async tab => {
  const user = userEvent.setup()
  const remove = tab === 'Notes' ? vi.mocked(deleteNote) : vi.mocked(deleteRecording)
  remove.mockRejectedValueOnce(new Error('Database unavailable')).mockResolvedValueOnce(undefined)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  renderLayout()
  await user.click(screen.getByRole('tab', { name: tab }))
  await user.click(
    tab === 'Notes'
      ? screen.getAllByRole('button', { name: 'Delete note' })[0]
      : screen.getByRole('button', { name: 'Delete Take a' })
  )
  await user.click(screen.getByRole('button', { name: 'Delete' }))
  await waitFor(() => expect(toast.error).toHaveBeenCalled())
  expect(screen.getByRole('button', { name: 'Delete' })).toBeEnabled()
  await user.click(screen.getByRole('button', { name: 'Delete' }))
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument())
  expect(remove).toHaveBeenCalledTimes(2)
  expect(remove).toHaveBeenLastCalledWith(tab === 'Notes' ? 'note-a' : 'take-a')
  vi.restoreAllMocks()
})
