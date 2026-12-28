import { db, songsTable, recordingDetailsTable, recordingAudioTable, notesTable } from '#lib/db'
import type { LyricsSection, LyricsSectionFormData, Song } from '#globals/types/global-types.tsx'

export type SongDetailsInput = Pick<Song, 'title' | 'songKey' | 'bpm' | 'tuning' | 'tags' | 'status'>

export const createSong = async (): Promise<string> => {
  const now = new Date().toISOString()

  const newSong: Song = {
    id: crypto.randomUUID(),
    title: 'Untitled song',
    sections: [],
    status: 'Idea',
    tags: [],
    lastEdited: now,
    takes: 0,
    songKey: null,
    bpm: null,
    tuning: null,
    createdAt: now,
    notes: null,
    archivedAt: null
  }

  await songsTable.add(newSong)
  return newSong.id
}

export const archiveSong = async (songId: string): Promise<void> => {
  const now = new Date().toISOString()

  const updatedCount = await songsTable.update(songId, {
    archivedAt: now,
    lastEdited: now
  })

  if (updatedCount === 0) {
    throw new Error('Song not found')
  }
}

export const restoreSong = async (songId: string): Promise<void> => {
  const now = new Date().toISOString()

  const updatedCount = await songsTable.update(songId, {
    archivedAt: null,
    lastEdited: now
  })

  if (updatedCount === 0) {
    throw new Error('Song not found')
  }
}

export const deleteSong = async (songId: string): Promise<void> => {
  await db.transaction('rw', songsTable, recordingDetailsTable, recordingAudioTable, notesTable, async () => {
    const song = await songsTable.get(songId)

    if (!song) return

    const recordings = await recordingDetailsTable.where('songId').equals(songId).toArray()
    const notes = await notesTable.where('songId').equals(songId).toArray()

    const recordingIds = recordings.map(recording => recording.id)
    const noteIds = notes.map(note => note.id)

    await recordingAudioTable.bulkDelete(recordingIds)
    await recordingDetailsTable.bulkDelete(recordingIds)
    await notesTable.bulkDelete(noteIds)
    await songsTable.delete(songId)
  })
}

export const updateSongDetails = async (songId: string, input: SongDetailsInput): Promise<void> => {
  const updatedCount = await songsTable.update(songId, {
    ...input,
    title: input.title.trim() || 'Untitled song',
    songKey: input.songKey?.trim() || null,
    tuning: input.tuning?.trim() || null,
    lastEdited: new Date().toISOString()
  })

  if (updatedCount === 0) {
    throw new Error('Song not found')
  }
}

export const addSection = async (songId: string, section: LyricsSectionFormData): Promise<void> => {
  await db.transaction('rw', songsTable, async () => {
    const song = await songsTable.get(songId)

    if (!song) {
      throw new Error('Song not found')
    }

    const now = new Date().toISOString()

    const newSection: LyricsSection = {
      ...section,
      createdAt: now,
      lastEdited: now
    }

    await songsTable.update(songId, {
      sections: [...(song.sections ?? []), newSection],
      lastEdited: now
    })
  })
}

export const updateSection = async (songId: string, editedSection: LyricsSectionFormData): Promise<void> => {
  await db.transaction('rw', songsTable, async () => {
    const song = await songsTable.get(songId)

    if (!song) {
      throw new Error('Song not found')
    }

    const sections = song?.sections ?? []
    const index = sections.findIndex(section => section.id === editedSection.id)

    if (index === -1) {
      throw new Error('Section not found')
    }

    const now = new Date().toISOString()

    // Create a new array with the updated section
    const updatedSections = [...sections]
    updatedSections[index] = {
      ...editedSection,
      createdAt: sections[index].createdAt,
      lastEdited: now
    }

    await songsTable.update(songId, {
      sections: updatedSections,
      lastEdited: now
    })
  })
}

export const moveSectionUp = async (songId: string, sectionId: string) => {
  await db.transaction('rw', songsTable, async () => {
    const song = await songsTable.get(songId)

    if (!song) {
      throw new Error('Song not found')
    }

    const sections = song?.sections ?? []
    const sectionIndex = sections.findIndex(section => section.id === sectionId)

    if (sectionIndex === -1) {
      throw new Error('Section not found')
    }

    // If the section is already at the top, do nothing
    if (sectionIndex === 0) return

    // Swap the section with the one above it
    const newSections = [...sections]
    const temp = newSections[sectionIndex]

    newSections[sectionIndex] = newSections[sectionIndex - 1]
    newSections[sectionIndex - 1] = temp

    await songsTable.update(song.id, {
      sections: newSections,
      lastEdited: new Date().toISOString()
    })
  })
}

export const moveSectionDown = async (songId: string, sectionId: string) => {
  await db.transaction('rw', songsTable, async () => {
    const song = await songsTable.get(songId)

    if (!song) {
      throw new Error('Song not found')
    }

    const sections = song.sections ?? []
    const sectionIndex = sections.findIndex(section => section.id === sectionId)

    if (sectionIndex === -1) {
      throw new Error('Section not found')
    }

    // If the section is already at the bottom, do nothing
    if (sectionIndex === sections.length - 1) return

    const newSections = [...sections]
    const temp = newSections[sectionIndex]

    // Swap the section with the one below it
    newSections[sectionIndex] = newSections[sectionIndex + 1]
    newSections[sectionIndex + 1] = temp

    await songsTable.update(song.id, {
      sections: newSections,
      lastEdited: new Date().toISOString()
    })
  })
}

export const deleteSection = async (songId: string, sectionId: string) => {
  await db.transaction('rw', songsTable, recordingDetailsTable, recordingAudioTable, notesTable, async () => {
    const song = await songsTable.get(songId)

    // validate the song first before we query the recordings and notes
    if (!song) {
      throw new Error('Song not found')
    }

    const recordings = await recordingDetailsTable
      .where('sectionId')
      .equals(sectionId)
      .filter(recording => recording.songId === songId)
      .toArray()
    const notes = await notesTable
      .where('sectionId')
      .equals(sectionId)
      .filter(note => note.songId === songId)
      .toArray()

    const sections = song.sections ?? []
    const sectionIndex = sections.findIndex(section => section.id === sectionId)
    const recordingIds = recordings.map(recording => recording.id)
    const noteIds = notes.map(note => note.id)

    if (sectionIndex === -1) {
      throw new Error('Section not found')
    }

    // Remove the section from the sections array
    const newSections = [...sections]
    newSections.splice(sectionIndex, 1)

    await songsTable.update(song.id, {
      sections: newSections,
      lastEdited: new Date().toISOString()
    })

    // Delete the recordings, recording details, and notes
    await recordingAudioTable.bulkDelete(recordingIds)
    await recordingDetailsTable.bulkDelete(recordingIds)
    await notesTable.bulkDelete(noteIds)
  })
}
