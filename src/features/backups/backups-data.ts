import Dexie from 'dexie'
import { exportDB, importInto, peakImportFile } from 'dexie-export-import'
import { db } from '#lib/db'
import type { Song, RecordingDetails, NotesDetails, SongTag } from '#globals/types/global-types'
import { BackupValidationError, validateBackupRecord } from './backup-validation'

export const createBackup = async (): Promise<{ blob: Blob; filename: string }> => {
  const blob = await exportDB(db)
  const date = new Date().toISOString().slice(0, 10)
  return { blob, filename: `${db.name}-backup-${date}.json` }
}

async function validateRelationships(staging: Dexie) {
  const songs = new Map<string, Set<string>>()
  const recordings = new Set<string>()
  const audio = new Set<string>()
  for (const song of await staging.table<Song>('songs').toArray()) {
    songs.set(song.id, new Set(song.sections.map(section => section.id)))
  }
  const checkAssociation = (item: RecordingDetails | NotesDetails) => {
    const sections = songs.get(item.songId)
    if (!sections || (item.sectionId !== null && !sections.has(item.sectionId))) {
      throw new BackupValidationError(
        'A note or recording refers to a missing song or section. The backup was not restored.'
      )
    }
  }
  for (const recording of await staging.table<RecordingDetails>('recordingDetails').toArray()) {
    checkAssociation(recording)
    recordings.add(recording.id)
  }
  for (const note of await staging.table<NotesDetails>('notes').toArray()) checkAssociation(note)
  for (const recordingId of await staging.table('recordingAudio').toCollection().primaryKeys()) {
    const item = { recordingId: String(recordingId) }
    if (!recordings.has(item.recordingId))
      throw new BackupValidationError('The backup contains audio without a matching recording.')
    audio.add(item.recordingId)
  }
  if ([...recordings].some(recordingId => !audio.has(recordingId))) {
    throw new BackupValidationError('Audio is missing from one or more recordings in this backup.')
  }
}

async function removeDuplicateLabels(staging: Dexie) {
  const canonicalTags = new Map<string, string>()
  for (const name of ['tags', 'statuses']) {
    const seen = new Set<string>()
    const duplicateIds: string[] = []
    for (const item of await staging.table<SongTag>(name).toArray()) {
      const label = item.name.trim()
      const normalized = label.toLowerCase()
      if (seen.has(normalized)) duplicateIds.push(item.id)
      else {
        seen.add(normalized)
        if (name === 'tags') canonicalTags.set(normalized, label)
        if (item.name !== label) await staging.table(name).update(item.id, { name: label })
      }
    }
    await staging.table(name).bulkDelete(duplicateIds)
  }
  // Songs store tag names, so consolidation must also preserve filter matches.
  await staging
    .table<Song>('songs')
    .toCollection()
    .modify(song => {
      song.tags = [...new Set(song.tags.map(tag => canonicalTags.get(tag.trim().toLowerCase()) ?? tag.trim()))]
    })
}

let isRestoring = false

/** Restore is a complete replacement, never a merge. Call only after user confirmation. */
export const restoreBackup = async (file: File): Promise<void> => {
  if (isRestoring) throw new BackupValidationError('A backup restore is already running. Please wait for it to finish.')
  isRestoring = true
  const staging = new Dexie(`${db.name}-restore-${crypto.randomUUID()}`)
  try {
    if (file.size === 0) throw new BackupValidationError('This backup file is empty. Choose a complete JSON export.')
    await db.open()
    const metadata = await peakImportFile(file)
    const source = metadata.data
    if (source.databaseName !== db.name)
      throw new BackupValidationError('This file is not a backup of your Songwriting Studio workspace.')
    if (![6, db.verno].includes(source.databaseVersion)) {
      throw new BackupValidationError(
        `This backup uses database version ${source.databaseVersion}; this app requires version ${db.verno}. Use a compatible app version to restore it.`
      )
    }
    const expected = db.tables.map(table => table.name).sort()
    const actual = source.tables.map(table => table.name).sort()
    if (JSON.stringify(expected) !== JSON.stringify(actual))
      throw new BackupValidationError('This backup is missing workspace tables or contains unsupported tables.')
    const schema = Object.fromEntries(
      db.tables.map(table => [
        table.name,
        [table.schema.primKey.src, ...table.schema.indexes.map(index => index.src)].join(',')
      ])
    )
    for (const table of source.tables) {
      if (
        table.schema.split(',')[0].trim() !== db.table(table.name).schema.primKey.src ||
        !Number.isSafeInteger(table.rowCount) ||
        table.rowCount < 0
      ) {
        throw new BackupValidationError('This backup has an incompatible table definition.')
      }
    }
    staging.version(db.verno).stores(schema)
    await importInto(staging, file, {
      acceptNameDiff: true,
      acceptVersionDiff: source.databaseVersion === 6,
      filter: (table, value: unknown) => {
        validateBackupRecord(table, value)
        return true
      }
    })
    for (const table of source.tables) {
      if ((await staging.table(table.name).count()) !== table.rowCount)
        throw new BackupValidationError('This backup is incomplete. No workspace data was changed.')
    }
    // Version 6 exports may still use the old Archived status.
    await staging
      .table('songs')
      .where('status')
      .equals('Archived')
      .modify(song => {
        song.status = 'Idea'
        song.archivedAt = song.archivedAt ?? song.lastEdited
      })
    await staging.table('statuses').where('name').equals('Archived').delete()
    await validateRelationships(staging)
    await removeDuplicateLabels(staging)

    // All reads/validation finish in staging before the live replacement begins.
    // Keep staged reads alive inside the single live transaction without loading
    // every audio Blob into memory at once. Any failed write rolls back the clears.
    await db.transaction('rw', db.tables, async () => {
      for (const table of db.tables) await table.clear()
      for (const name of expected) {
        let offset = 0
        while (true) {
          const batch = await Dexie.waitFor(staging.table(name).offset(offset).limit(100).toArray())
          if (batch.length === 0) break
          await db.table(name).bulkAdd(batch)
          offset += batch.length
        }
      }
    })
  } catch (error) {
    if (error instanceof BackupValidationError) throw error
    throw new BackupValidationError(
      'Could not restore this backup. Your current workspace was not changed. Check the file and available browser storage, then try again.'
    )
  } finally {
    try {
      await staging.delete()
    } catch (error) {
      console.error('Could not remove the temporary restore database:', error)
    }
    isRestoring = false
  }
}
