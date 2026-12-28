import Dexie from 'dexie'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  db,
  songsTable,
  songTagsTable,
  songStatusesTable,
  recordingDetailsTable,
  recordingAudioTable,
  notesTable
} from '#lib/db'
import type { Song } from '#globals/types/global-types'
import { createBackup, restoreBackup } from './backups-data'

const now = '2026-01-01T00:00:00.000Z'
const song = (id = 'song-1'): Song => ({
  id,
  title: 'Test song',
  sections: [
    { id: 'verse', title: 'Verse', lyrics: 'Test lyrics', chords: ['G', 'D', 'G'], createdAt: now, lastEdited: now }
  ],
  status: 'Idea',
  tags: ['Pop'],
  takes: 0,
  songKey: null,
  bpm: null,
  tuning: null,
  notes: null,
  archivedAt: null,
  createdAt: now,
  lastEdited: now
})
const file = (blob: Blob) => new File([blob], 'backup.json', { type: 'application/json' })
const text = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsText(blob)
  })
async function clearWorkspace() {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) await table.clear()
  })
}
async function seed() {
  await songsTable.bulkAdd([song(), { ...song('archived-song'), archivedAt: now }])
  await songTagsTable.add({ id: 'pop', name: 'Pop', normalizedName: 'pop', createdAt: now })
  await songStatusesTable.add({ id: 'idea', name: 'Idea', normalizedName: 'idea', createdAt: now })
  await notesTable.bulkAdd(
    [null, 'verse'].map((sectionId, index) => ({
      id: `note-${index}`,
      songId: 'song-1',
      sectionId,
      name: 'Note',
      content: 'Content',
      createdAt: now,
      lastEdited: now
    }))
  )
}
beforeEach(async () => {
  await db.open()
  await clearWorkspace()
})
afterEach(() => vi.restoreAllMocks())

test('replaces an existing workspace and repeated restores do not duplicate seeded labels', async () => {
  await seed()
  // Also repair duplicate display labels from previous additive imports.
  await songTagsTable.add({ id: 'duplicate-pop', name: ' pop ', normalizedName: 'pop', createdAt: now })
  const backup = file((await createBackup()).blob)
  await clearWorkspace()
  await songsTable.add(song('destination-song'))
  await songTagsTable.add({ id: 'destination-pop', name: 'Pop', normalizedName: 'pop', createdAt: now })
  await songStatusesTable.add({ id: 'destination-idea', name: 'Idea', normalizedName: 'idea', createdAt: now })
  await restoreBackup(backup)
  await restoreBackup(backup)
  expect(await songsTable.get('destination-song')).toBeUndefined()
  expect(await songsTable.count()).toBe(2)
  expect((await songsTable.get('song-1'))?.sections[0].chords).toEqual(['G', 'D', 'G'])
  expect((await songsTable.get('archived-song'))?.archivedAt).toBe(now)
  expect(await notesTable.count()).toBe(2)
  expect(await songTagsTable.count()).toBe(1)
  expect((await songsTable.get('song-1'))?.tags).toEqual([(await songTagsTable.toArray())[0].name])
  expect(await songStatusesTable.count()).toBe(1)
})

test('round-trips section and whole-song audio without changing the Blob bytes', async () => {
  // JSDOM Blobs are not supported by Node's structuredClone. Preserve Blob
  // bytes here so fake-indexeddb models the browser's native Blob cloning.
  const nativeClone = globalThis.structuredClone
  const clone = <T>(value: T): T => {
    if (value instanceof Blob) return value.slice(0, value.size, value.type) as T
    if (Array.isArray(value)) return value.map(item => clone(item)) as T
    if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)])) as T
    }
    return nativeClone(value)
  }
  vi.spyOn(globalThis, 'structuredClone').mockImplementation(clone)
  await seed()
  for (const [index, sectionId] of [null, 'verse'].entries()) {
    const id = `recording-${index}`
    await recordingDetailsTable.add({
      id,
      name: 'Take',
      songId: 'song-1',
      sectionId,
      source: 'recorded',
      mimeType: 'audio/webm',
      durationSeconds: 3,
      createdAt: now,
      lastEdited: now
    })
    await recordingAudioTable.add({
      recordingId: id,
      audioBlob: new Blob([`audio fixture ${index}`], { type: 'audio/webm' })
    })
  }
  const backup = file((await createBackup()).blob)
  await clearWorkspace()
  await restoreBackup(backup)
  for (const index of [0, 1]) {
    const audio = await recordingAudioTable.get(`recording-${index}`)
    expect(audio?.audioBlob).toBeInstanceOf(Blob)
    expect(audio?.audioBlob?.type).toBe('audio/webm')
    expect(await text(audio!.audioBlob!)).toBe(`audio fixture ${index}`)
  }
  expect((await recordingDetailsTable.get('recording-1'))?.sectionId).toBe('verse')
})

test.each(['invalid-title', 'missing-table', 'wrong-version', 'wrong-database', 'incomplete-rows'])(
  'rejects %s without changing existing data',
  async problem => {
    await seed()
    const backup = JSON.parse(await text((await createBackup()).blob))
    if (problem === 'invalid-title')
      backup.data.data.find((table: { tableName: string }) => table.tableName === 'songs').rows[0].title = null
    if (problem === 'missing-table')
      backup.data.tables = backup.data.tables.filter((table: { name: string }) => table.name !== 'notes')
    if (problem === 'wrong-version') backup.data.databaseVersion += 100
    if (problem === 'wrong-database') backup.data.databaseName = 'another-app'
    if (problem === 'incomplete-rows')
      backup.data.tables.find((table: { name: string }) => table.name === 'notes').rowCount += 1
    await expect(restoreBackup(file(new Blob([JSON.stringify(backup)])))).rejects.toThrow()
    expect(await songsTable.get('song-1')).toEqual(song())
    expect(await notesTable.count()).toBe(2)
  }
)

test.each(['missing-song', 'missing-section', 'missing-audio'])(
  'rejects %s associations before replacing data',
  async problem => {
    await seed()
    if (problem === 'missing-audio') {
      await recordingDetailsTable.add({
        id: 'missing-audio',
        name: 'Take',
        songId: 'song-1',
        sectionId: null,
        source: 'recorded',
        mimeType: 'audio/webm',
        durationSeconds: 3,
        createdAt: now,
        lastEdited: now
      })
    } else {
      await notesTable.add({
        id: 'bad-note',
        name: 'Note',
        content: 'Content',
        songId: problem === 'missing-song' ? 'missing' : 'song-1',
        sectionId: problem === 'missing-section' ? 'missing' : null,
        createdAt: now,
        lastEdited: now
      })
    }
    const backup = file((await createBackup()).blob)
    await clearWorkspace()
    await songsTable.add(song('keep-me'))
    await expect(restoreBackup(backup)).rejects.toThrow()
    expect(await songsTable.toArray()).toEqual([song('keep-me')])
  }
)

test('a live write failure rolls back the replacement including the table clears', async () => {
  await seed()
  const backup = file((await createBackup()).blob)
  await clearWorkspace()
  await songsTable.add(song('keep-me'))
  await notesTable.add({
    id: 'keep-note',
    name: 'Keep',
    content: 'Keep content',
    songId: 'keep-me',
    sectionId: null,
    createdAt: now,
    lastEdited: now
  })
  vi.spyOn(songsTable, 'bulkAdd').mockImplementationOnce(() => {
    throw new Error('Storage unavailable')
  })
  await expect(restoreBackup(backup)).rejects.toThrow('Your current workspace was not changed')
  expect(await songsTable.toArray()).toEqual([song('keep-me')])
  expect(await notesTable.get('keep-note')).toBeDefined()
})

test('rejects empty and malformed JSON backups and removes temporary databases', async () => {
  await seed()
  await expect(restoreBackup(file(new Blob([])))).rejects.toThrow('empty')
  await expect(restoreBackup(file(new Blob(['not JSON'])))).rejects.toThrow('current workspace was not changed')
  expect(await songsTable.count()).toBe(2)
  expect((await Dexie.getDatabaseNames()).filter(name => name.startsWith(`${db.name}-restore-`))).toEqual([])
})

test('restores version 6 exports and migrates the old Archived status without losing the song', async () => {
  await seed()
  const backup = JSON.parse(await text((await createBackup()).blob))
  backup.data.databaseVersion = 6
  backup.data.data
    .find((table: { tableName: string }) => table.tableName === 'songs')
    .rows.find((song: { id: string }) => song.id === 'song-1').status = 'Archived'
  await restoreBackup(file(new Blob([JSON.stringify(backup)])))
  const restored = await songsTable.get('song-1')
  expect(restored).toMatchObject({ status: 'Idea', archivedAt: now })
  const allSongs = await songsTable.toArray()
  expect(allSongs.some(song => song.status === 'Idea' && song.archivedAt !== null)).toBe(true)
  expect((await songStatusesTable.toArray()).some(status => String(status.name) === 'Archived')).toBe(false)
})
