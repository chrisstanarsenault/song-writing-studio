export class BackupValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BackupValidationError'
  }
}

type Row = Record<string, unknown>
const isObject = (value: unknown): value is Row => typeof value === 'object' && value !== null && !Array.isArray(value)
const string = (value: unknown): value is string => typeof value === 'string'
const id = (value: unknown): value is string => string(value) && value.trim().length > 0
const nullableString = (value: unknown) => value === null || string(value)
const date = (value: unknown) => string(value) && Number.isFinite(Date.parse(value))
const nullableDate = (value: unknown) => value === null || date(value)
const number = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0
const strings = (value: unknown) => Array.isArray(value) && value.every(string)
const status = (value: unknown) =>
  value === null || ['Idea', 'In progress', 'Completed', 'Archived'].includes(value as string)

export function validateBackupRecord(table: string, value: unknown): asserts value is Row {
  if (!isObject(value)) throw new BackupValidationError(`Invalid ${table} record in backup.`)
  const timestamps = () => date(value.createdAt) && date(value.lastEdited)
  let valid = false
  switch (table) {
    case 'songs': {
      const sectionIds = new Set<string>()
      valid =
        id(value.id) &&
        string(value.title) &&
        status(value.status) &&
        strings(value.tags) &&
        timestamps() &&
        nullableDate(value.archivedAt) &&
        nullableString(value.songKey) &&
        (value.bpm === null || (number(value.bpm) && value.bpm > 0)) &&
        nullableString(value.tuning) &&
        nullableString(value.notes) &&
        number(value.takes) &&
        Number.isInteger(value.takes) &&
        Array.isArray(value.sections) &&
        value.sections.every((section: unknown) => {
          if (!isObject(section) || !id(section.id) || sectionIds.has(section.id)) return false
          sectionIds.add(section.id)
          return (
            nullableString(section.title) &&
            nullableString(section.lyrics) &&
            strings(section.chords) &&
            date(section.createdAt) &&
            date(section.lastEdited)
          )
        })
      break
    }
    case 'notes':
      valid =
        id(value.id) &&
        id(value.songId) &&
        (value.sectionId === null || id(value.sectionId)) &&
        string(value.name) &&
        string(value.content) &&
        timestamps()
      break
    case 'recordingDetails':
      valid =
        id(value.id) &&
        id(value.songId) &&
        (value.sectionId === null || id(value.sectionId)) &&
        string(value.name) &&
        ['recorded', 'uploaded'].includes(value.source as string) &&
        id(value.mimeType) &&
        number(value.durationSeconds) &&
        timestamps()
      break
    case 'recordingAudio':
      valid = id(value.recordingId) && value.audioBlob instanceof Blob && value.audioBlob.size > 0
      break
    case 'tags':
    case 'statuses':
      valid =
        id(value.id) &&
        id(value.name) &&
        id(value.normalizedName) &&
        date(value.createdAt) &&
        (table !== 'statuses' || status(value.name))
      break
    // Legacy informational table. It has no role in song or attachment identity.
    case 'key':
      valid = date(value.lastExportedAt)
      break
  }
  if (!valid)
    throw new BackupValidationError(
      `Invalid ${table} record in backup. Check that this is a complete, unmodified Songwriting Studio backup.`
    )
}
