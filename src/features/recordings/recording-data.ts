import { db, recordingDetailsTable, recordingAudioTable } from '#lib/db'
import type { RecordingFormInput, RecordingDetails, RecordingAudio, UpdateRecordingFormDataInput } from '#globals/types/global-types'

export const addRecording = async (recordingDetails: RecordingFormInput): Promise<void> => {
  const now = new Date().toISOString()
  const recordingId = crypto.randomUUID()

  if (!recordingDetails.songId) {
    throw new Error('Song ID is required')
  }

  const addRecording: RecordingDetails = {
    id: recordingId,
    name: recordingDetails.name,
    songId: recordingDetails.songId,
    sectionId: recordingDetails.sectionId,
    source: recordingDetails.source as 'recorded' | 'uploaded' || "",
    mimeType: recordingDetails.mimeType,
    durationSeconds: recordingDetails.durationSeconds,
    createdAt: now,
    lastEdited: now
  }

  const addAudio: RecordingAudio = {
    recordingId,
    audioBlob: recordingDetails.blob,
  }

  if (!recordingDetails.blob || recordingDetails.blob.size === 0) {
    throw new Error('Audio blob is required')
  }

  await db.transaction('rw', recordingDetailsTable, recordingAudioTable, async () => {
    await recordingDetailsTable.add(addRecording)
    await recordingAudioTable.add(addAudio)
  })
}

export const deleteRecording = async (recordingId: string): Promise<void> => {
  await db.transaction('rw', recordingDetailsTable, recordingAudioTable, async () => {
    await recordingDetailsTable.delete(recordingId)
    await recordingAudioTable.delete(recordingId)
  })
}

export const updateRecording = async (recordingId: string, input: UpdateRecordingFormDataInput): Promise<void> => {
  const detailsCount = await recordingDetailsTable.update(recordingId, {
    name: input.name.trim() || 'Untitled recording',
    lastEdited: new Date().toISOString(),
  })

  if (detailsCount === 0) {
    throw new Error('Recording not found')
  }
}
