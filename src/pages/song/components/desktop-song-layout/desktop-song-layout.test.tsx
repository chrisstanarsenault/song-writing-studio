import { expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Song, LyricsSection } from '#globals/types/global-types'
import { DesktopSongLayout } from './desktop-song-layout'
vi.mock('#pages/song/components/recording-notes-container/recording-notes-container', () => ({
  RecordingNotesContainer: () => null
}))
vi.mock('#pages/song/components/lyrics/lyric-container/lyric-container', () => ({
  LyricContainer: ({
    id,
    onEdit,
    onDelete,
    onMoveUp,
    onMoveDown
  }: {
    id: string
    onEdit: () => void
    onDelete: () => void
    onMoveUp: () => void
    onMoveDown: () => void
  }) => (
    <div>
      <button onClick={onEdit}>Edit {id}</button>
      <button onClick={onDelete}>Delete {id}</button>
      <button onClick={onMoveUp}>Up {id}</button>
      <button onClick={onMoveDown}>Down {id}</button>
    </div>
  )
}))
test('passes the clicked section ID to every desktop section action', async () => {
  const user = userEvent.setup()
  const section = (id: string): LyricsSection => ({
    id,
    title: id,
    lyrics: '',
    chords: [],
    createdAt: '2026-01-01',
    lastEdited: '2026-01-01'
  })
  const song: Song = {
    id: 'song',
    title: 'Song',
    sections: [section('a'), section('b')],
    status: 'Idea',
    tags: [],
    takes: 0,
    songKey: null,
    bpm: null,
    tuning: null,
    notes: null,
    archivedAt: null,
    createdAt: '2026-01-01',
    lastEdited: '2026-01-01'
  }
  const onEdit = vi.fn(),
    onDelete = vi.fn(),
    onMoveUp = vi.fn(),
    onMoveDown = vi.fn()
  render(
    <DesktopSongLayout
      song={song}
      recordingsResult={undefined}
      notesResult={undefined}
      onEdit={onEdit}
      onDelete={onDelete}
      onMoveUp={onMoveUp}
      onMoveDown={onMoveDown}
      onAddSection={vi.fn()}
    />
  )
  for (const [label, callback] of [
    ['Edit', onEdit],
    ['Delete', onDelete],
    ['Up', onMoveUp],
    ['Down', onMoveDown]
  ] as const) {
    await user.click(screen.getByRole('button', { name: `${label} b` }))
    expect(callback).toHaveBeenCalledWith('b')
  }
})
