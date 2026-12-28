import { beforeEach, expect, test } from 'vitest'
import { db, songsTable, recordingDetailsTable, recordingAudioTable, notesTable } from '#lib/db'

import type { Song, LyricsSection, RecordingDetails, NotesDetails } from '#globals/types/global-types'

import { deleteSection, deleteSong, archiveSong, restoreSong } from './song-data'

const songId = 'test-song-id'
const sectionAId = 'section-a'
const sectionBId = 'section-b'
const timestamp = '2026-01-01T00:00:00.000Z'

beforeEach(async () => {
  await db.transaction('rw', songsTable, recordingDetailsTable, recordingAudioTable, notesTable, async () => {
    await songsTable.clear()
    await recordingDetailsTable.clear()
    await recordingAudioTable.clear()
    await notesTable.clear()
  })
})

test('deletes a section and its attachments while perserving other data', async () => {
  const sections: LyricsSection[] = [
    {
      id: sectionAId,
      title: 'Verse',
      lyrics: 'Verse lyrics',
      chords: [],
      createdAt: timestamp,
      lastEdited: timestamp
    },
    {
      id: sectionBId,
      title: 'Chorus',
      lyrics: 'Chorus lyrics',
      chords: [],
      createdAt: timestamp,
      lastEdited: timestamp
    }
  ]

  const song: Song = {
    id: songId,
    title: 'Test song',
    sections,
    status: 'Idea',
    tags: [],
    takes: 0,
    songKey: null,
    bpm: null,
    tuning: null,
    notes: null,
    createdAt: timestamp,
    lastEdited: timestamp,
    archivedAt: null
  }

  await songsTable.add(song)

  const recordings: RecordingDetails[] = [
    { id: 'recording-a', sectionId: sectionAId },
    { id: 'recording-b', sectionId: sectionBId },
    { id: 'recording-c', sectionId: null }
  ].map(recording => ({
    ...recording,
    songId,
    name: recording.id,
    source: 'recorded' as const,
    mimeType: 'audio/webm',
    durationSeconds: 5,
    createdAt: timestamp,
    lastEdited: timestamp
  }))

  await recordingDetailsTable.bulkAdd(recordings)

  await recordingAudioTable.bulkAdd(
    recordings.map(recording => ({
      recordingId: recording.id,
      audioBlob: new Blob(['test audio'], { type: 'audio/webm' })
    }))
  )

  const notes: NotesDetails[] = [
    { id: 'note-a', sectionId: sectionAId },
    { id: 'note-b', sectionId: sectionBId },
    { id: 'note-c', sectionId: null }
  ].map(note => ({
    ...note,
    songId,
    name: note.id,
    content: 'Test note content',
    createdAt: timestamp,
    lastEdited: timestamp
  }))

  await notesTable.bulkAdd(notes)

  await deleteSection(songId, sectionAId)

  const updatedSong = await songsTable.get(songId)

  expect(updatedSong?.sections).toEqual([sections[1]])
  expect(updatedSong?.lastEdited).not.toBe(timestamp)

  expect(await recordingDetailsTable.get('recording-a')).toBeUndefined()
  expect(await recordingAudioTable.get('recording-a')).toBeUndefined()
  expect(await notesTable.get('note-a')).toBeUndefined()

  // Other section and whole song attachments must survive
  for (const id of ['recording-b', 'recording-c']) {
    expect(await recordingDetailsTable.get(id)).toBeDefined()
    expect(await recordingAudioTable.get(id)).toBeDefined()
  }

  for (const id of ['note-b', 'note-c']) {
    expect(await notesTable.get(id)).toBeDefined()
  }
})

const wholeSong = (id: string): Song => ({
  id,
  title: id,
  sections: [],
  status: 'Completed',
  tags: [],
  takes: 0,
  songKey: null,
  bpm: null,
  tuning: null,
  notes: null,
  archivedAt: null,
  createdAt: timestamp,
  lastEdited: timestamp
})

test('permanently deletes a song and all attachments while preserving another song', async () => {
  for (const id of ['delete-me', 'keep-me']) {
    await songsTable.add(wholeSong(id))
    await recordingDetailsTable.add({
      id: `${id}-take`,
      name: 'Take',
      songId: id,
      sectionId: null,
      source: 'recorded',
      mimeType: 'audio/webm',
      durationSeconds: 1,
      createdAt: timestamp,
      lastEdited: timestamp
    })
    await recordingAudioTable.add({ recordingId: `${id}-take`, audioBlob: new Blob(['fixture']) })
    await notesTable.add({
      id: `${id}-note`,
      name: 'Note',
      content: 'Content',
      songId: id,
      sectionId: null,
      createdAt: timestamp,
      lastEdited: timestamp
    })
  }
  await deleteSong('delete-me')
  expect(await songsTable.get('delete-me')).toBeUndefined()
  expect(await recordingDetailsTable.get('delete-me-take')).toBeUndefined()
  expect(await recordingAudioTable.get('delete-me-take')).toBeUndefined()
  expect(await notesTable.get('delete-me-note')).toBeUndefined()
  expect(await songsTable.get('keep-me')).toEqual(wholeSong('keep-me'))
  expect(await recordingDetailsTable.get('keep-me-take')).toBeDefined()
  expect(await recordingAudioTable.get('keep-me-take')).toBeDefined()
  expect(await notesTable.get('keep-me-note')).toBeDefined()
})

test('archive and restore preserve songwriting status and attachments', async () => {
  await songsTable.add(wholeSong('song'))
  const note = {
    id: 'note',
    name: 'Note',
    content: 'Content',
    songId: 'song',
    sectionId: null,
    createdAt: timestamp,
    lastEdited: timestamp
  }
  await notesTable.add(note)
  await archiveSong('song')
  expect(await songsTable.get('song')).toMatchObject({ status: 'Completed', archivedAt: expect.any(String) })
  expect((await songsTable.get('song'))?.lastEdited).not.toBe(timestamp)
  await restoreSong('song')
  expect(await songsTable.get('song')).toMatchObject({ status: 'Completed', archivedAt: null })
  expect(await notesTable.get('note')).toEqual(note)
})
