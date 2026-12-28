import Dexie from 'dexie'
import { expect, test } from 'vitest'
import { db, songsTable, songStatusesTable } from './db'

test('upgrades legacy Archived statuses into the separate archive field', async () => {
  await db.open()
  const schema = Object.fromEntries(
    db.tables.map(table => [
      table.name,
      [table.schema.primKey.src, ...table.schema.indexes.map(index => index.src)].join(',')
    ])
  )
  await db.delete()
  const legacy = new Dexie(db.name)
  legacy.version(6).stores(schema)
  await legacy
    .table('songs')
    .add({
      id: 'legacy-song',
      title: 'Song',
      status: 'Archived',
      archivedAt: null,
      lastEdited: '2026-01-01T00:00:00.000Z'
    })
  await legacy.table('statuses').add({ id: 'archived', name: 'Archived' })
  legacy.close()
  await db.open()
  expect(await songsTable.get('legacy-song')).toMatchObject({ status: 'Idea', archivedAt: '2026-01-01T00:00:00.000Z' })
  expect(await songStatusesTable.get('archived')).toBeUndefined()
})
