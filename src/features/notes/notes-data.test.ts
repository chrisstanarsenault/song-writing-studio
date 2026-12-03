import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { notesTable } from '#lib/db'
import { addNote, updateNote } from './notes-data'

beforeEach(async () => {
  await notesTable.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

test('creates a note linked to a song and section', async () => {
  await addNote({
    songId: 'song-1',
    sectionId: 'section-1',
    name: 'Melody idea',
    content: 'Try a higher melody in the chorus.'
  })

  const notes = await notesTable.toArray()

  expect(notes).toHaveLength(1)
  expect(notes[0]).toMatchObject({
    songId: 'song-1',
    sectionId: 'section-1',
    name: 'Melody idea',
    content: 'Try a higher melody in the chorus.',
  })

  expect(notes[0].id).toEqual(expect.any(String))
  expect(notes[0].createdAt).toEqual(expect.any(String))
  expect(notes[0].lastEdited).toBe(notes[0].createdAt)
})

test('updates note content while preserving its identity and associations', async () => {
  const original = {
    id: 'note-1',
    songId: 'song-1',
    sectionId: 'section-1',
    name: 'Original name',
    content: 'Original content',
    createdAt: '2026-01-01T00:00:00.000Z',
    lastEdited: '2026-01-01T00:00:00.000Z',
  }
  await notesTable.add(original)

  await updateNote(original.id, {
    name: 'Updated name',
    content: 'Updated content',
  })

  const updated = await notesTable.get(original.id)

  expect(updated).toMatchObject({
    id: original.id,
    songId: original.songId,
    sectionId: original.sectionId,
    createdAt: original.createdAt,
    name: 'Updated name',
    content: 'Updated content',
  })

  expect(updated?.lastEdited).not.toBe(original.lastEdited)
  expect(await notesTable.count()).toBe(1)
})

test('creates a whole song note with sectionId null', async () => {
  await addNote({
    songId: 'song-1',
    sectionId: null,
    name: 'Melody idea',
    content: 'Try a higher melody in the chorus.'
  })

  const notes = await notesTable.toArray()

  expect(notes).toHaveLength(1)
  expect(notes[0]).toMatchObject({
    songId: 'song-1',
    sectionId: null,
    name: 'Melody idea',
    content: 'Try a higher melody in the chorus.',
  })

  expect(notes[0].id).toEqual(expect.any(String))
})

test('reject updates to a missing note', async () => {
  await expect(updateNote('missing-note', {
    name: 'Name',
    content: 'Content',
  })
  ).rejects.toThrow('Note not found')
})
