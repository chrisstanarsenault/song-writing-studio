import { Dexie } from 'dexie'
import { db } from '#lib/db'
import { exportDB, importInto } from 'dexie-export-import'

// Export the database
export const createBackup = async (): Promise<{ blob: Blob, filename: string }> => {
  const blob = await exportDB(db)
  const date = new Date().toISOString().slice(0, 10)

  return { blob, filename: `${db.name}-backup-${date}.json` }
}

export const restoreBackup = async (file: File) => {
  await importInto(db, file)
}
