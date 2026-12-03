import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { recordingDetailsTable, recordingAudioTable } from '#lib/db'

import { addRecording } from './recording-data'

beforeEach(async () => {
  await recordingDetailsTable.clear()
  await recordingAudioTable.clear()
})

afterEach(async () => {
  vi.restoreAllMocks()
})

test('rolls back recording metadata when saving audio fails', async () => {
  // Fail the second wrtie, after metadata has been added
  const audioWrite = vi.spyOn(recordingAudioTable, 'add').mockImplementationOnce(async () => {
    throw new Error('Audio write failed')
  })

  await expect(addRecording({
    songId: 'song-1',
    sectionId: null,
    name: 'First take',
    source: 'recorded',
    mimeType: 'audio/webm',
    durationSeconds: 5,
    blob: new Blob(['test audio'], { type: 'audio/webm' }),
  })).rejects.toThrow('Audio write failed')

  expect(audioWrite).toHaveBeenCalledTimes(1)

  expect(await recordingDetailsTable.count()).toBe(0)
  expect(await recordingAudioTable.count()).toBe(0)
})
