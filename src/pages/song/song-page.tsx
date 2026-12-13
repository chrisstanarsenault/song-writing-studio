import { useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { useLiveQuery } from 'dexie-react-hooks'
import { toast } from 'react-toastify'
import { Link } from 'react-router'

import Header from '#globals/components/header/header'
import { GlobalButton } from '#globals/components/global-button/global-button.tsx'
import { EditSongDetailsModal } from './components/edit-song-modal/edit-song-details-modal.tsx'
import { LyricSectionModal } from './components/lyrics/lyric-section-modal/lyric-section-modal.tsx'
import { LyricContainer } from './components/lyrics/lyric-container/lyric-container.tsx'
import { RecordingNotesContainer } from './components/recording-notes-container/recording-notes-container.tsx'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal.tsx'

import { songsTable, songStatusesTable, songTagsTable, recordingDetailsTable, notesTable } from '#lib/db.ts'
import {
  moveSectionUp,
  moveSectionDown,
  deleteSection,
  addSection,
  updateSection,
  archiveSong,
  restoreSong
} from '#features/songs/song-data.ts'

import type { LyricsSectionFormData } from '#globals/types/global-types.tsx'

import styles from './song-page.module.css'

type SectionModalState = { mode: 'create' } | { mode: 'edit'; sectionId: string } | null

const SongPage = () => {
  const [isEditingDetails, setIsEditingDetails] = useState(false)
  const [lyricModalState, setLyricModalState] = useState<SectionModalState>(null)
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [sectionIdToDelete, setSectionIdToDelete] = useState<string | null>(null)
  const [isDeletingSection, setIsDeletingSection] = useState(false)

  const { songId } = useParams()

  const pageResult = useLiveQuery(async () => {
    try {
      const [song, tagRecords, statusRecords] = await Promise.all([
        songId ? songsTable.get(songId) : Promise.resolve(undefined),
        songTagsTable.toArray(),
        songStatusesTable.toArray()
      ])

      return {
        status: 'success' as const,
        song: song ?? null,
        tags: tagRecords.map(tag => tag.name),
        statuses: statusRecords.map(status => status.name)
      }
    } catch (error) {
      console.error('Failed to load song:', error)

      return {
        status: 'error' as const
      }
    }
  }, [songId])

  const song = pageResult?.status === 'success' ? pageResult.song : null

  const recordingsResult = useLiveQuery(async () => {
    if (!songId) return { status: 'missing-song-id' as const }

    try {
      const recordings = await recordingDetailsTable.where('songId').equals(songId).toArray()

      return { status: 'success' as const, items: recordings }
    } catch (error) {
      console.error('Failed to load recordings:', error)

      return { status: 'error' as const }
    }
  }, [songId])

  const handleSaveNewLyricsSection = async (formData: LyricsSectionFormData): Promise<void> => {
    if (!song) throw new Error('Song not found')

    await addSection(song.id, formData)
    setLyricModalState(null)
  }

  const notesResult = useLiveQuery(async () => {
    if (!songId) return { status: 'missing-song-id' as const }

    try {
      const notes = await notesTable.where('songId').equals(songId).toArray()

      return { status: 'success' as const, items: notes }
    } catch (error) {
      console.error('Failed to load notes:', error)

      return { status: 'error' as const }
    }
  }, [songId])

  const handleMoveUp = async (sectionId: string) => {
    try {
      if (!song) throw new Error('Song not found')

      await moveSectionUp(song.id, sectionId)
    } catch (error) {
      toast.error('Failed to move section up or down')
      console.log('Failed to move section', error)
    }
  }

  const handleMoveDown = async (sectionId: string) => {
    try {
      if (!song) throw new Error('Song not found')

      await moveSectionDown(song.id, sectionId)
    } catch (error) {
      toast.error('Failed to move section up or down')
      console.log('Failed to move section', error)
    }
  }

  const editingSection =
    lyricModalState?.mode === 'edit'
      ? song?.sections?.find(section => section.id === lyricModalState.sectionId)
      : undefined

  const handleEdit = (id: string) => {
    setLyricModalState({ mode: 'edit', sectionId: id })
  }

  const handleSaveEditedSection = async (formData: LyricsSectionFormData) => {
    if (!song) throw new Error('Song not found')

    await updateSection(song.id, formData)
  }

  const requestDeleteSection = (sectionId: string) => {
    setSectionIdToDelete(sectionId)
    setIsConfirmingDelete(true)
  }

  const handleDelete = async (sectionId: string) => {
    if (isDeletingSection) return

    setIsDeletingSection(true)

    try {
      if (!song) throw new Error('Song not found')

      await deleteSection(song.id, sectionId)

      setSelectedSectionId(current => (current === sectionId ? null : current))
      setSectionIdToDelete(null)
      setIsConfirmingDelete(false)
    } catch (error) {
      toast.error('Failed to delete section')
      throw error
    } finally {
      setIsDeletingSection(false)
    }
  }

  const sectionToDelete = song?.sections?.find(section => section.id === sectionIdToDelete)

  const handleSelectSection = (id: string) => {
    if (selectedSectionId === id) {
      setSelectedSectionId(null)
    } else {
      setSelectedSectionId(id)
    }
  }

  const handleArchiveSong = async (songId: string) => {
    if (!song) return

    try {
      await archiveSong(songId)
    } catch (error) {
      toast.error('Failed to archive song')
      console.log('Failed to archive song', error)
    }
  }

  const handleRestoreSong = async (songId: string) => {
    if (!song) return

    try {
      await restoreSong(songId)
    } catch (error) {
      toast.error('Failed to restore song')
      console.log('Failed to restore song', error)
    }
  }

  const details = useMemo(() => {
    return {
      title: song?.title || '',
      songKey: song?.songKey || null,
      bpm: song?.bpm || null,
      tuning: song?.tuning || null,
      tags: song?.tags || [],
      status: song?.status || 'Idea'
    }
  }, [song])

  if (pageResult === undefined) return <p role="status">Loading...</p>

  if (pageResult.status === 'error') {
    return (
      <div role="alert">
        <p>Couldn't load this song. Please reload to try again.</p>
      </div>
    )
  }

  if (!song) {
    return (
      <div>
        <p>Song not found.</p>
        <Link to="/">Return to library</Link>
      </div>
    )
  }

  return (
    <div className={styles.background}>
      <Header
        title={song?.title || 'Untitled song'}
        description={song?.status || 'Ideas'}
        editIcon={true}
        archiveIcon={true}
        isArchived={song?.archivedAt !== null}
        archiveOnClick={() => {
          handleArchiveSong(song.id)
        }}
        restoreOnClick={() => {
          handleRestoreSong(song.id)
        }}
        editIconOnClick={() => {
          setIsEditingDetails(!isEditingDetails)
        }}
      />

      <section className={styles.fullSongContainer}>
        <div className={styles.songDetailsContainer}>
          <section className={styles.songDetailsSection}>
            <div>
              <p>KEY</p>
              <p>{song?.songKey || 'Unknown key'}</p>
            </div>

            <div>
              <p>BPM</p>
              <p>{song?.bpm || 'No BPM set'}</p>
            </div>

            <div>
              <p>Tuning</p>
              <p>{song?.tuning || 'No tuning set'}</p>
            </div>
          </section>

          <section className={styles.songDetailsSection}>
            <div>
              <p>Tags</p>
              <p>{song?.tags?.join(', ') || 'No tags'}</p>
            </div>

            <div>
              <p>Status</p>
              <p>{song?.status || 'Unknown song status'}</p>
            </div>
          </section>
        </div>

        <section className={styles.lyricsRecordingContainer}>
          <section className={styles.lyricsContainer}>
            {song?.sections?.map(section => (
              <LyricContainer
                key={section.id}
                {...section}
                isSelected={section.id === selectedSectionId}
                onSelect={() => handleSelectSection(section.id)}
                onMoveDown={() => handleMoveDown(section.id)}
                onMoveUp={() => handleMoveUp(section.id)}
                onEdit={() => handleEdit(section.id)}
                onDelete={() => requestDeleteSection(section.id)}
              />
            ))}

            <GlobalButton variant="primary" onClick={() => setLyricModalState({ mode: 'create' })}>
              Add another section
            </GlobalButton>
          </section>

          <RecordingNotesContainer
            songId={song.id}
            sectionId={selectedSectionId}
            sections={song.sections ?? []}
            recordingsResult={recordingsResult}
            notesResult={notesResult}
          />
        </section>
      </section>

      {isEditingDetails && (
        <EditSongDetailsModal
          onClose={() => setIsEditingDetails(false)}
          songId={song.id}
          details={details}
          tagsList={pageResult.tags}
          statusList={pageResult.statuses}
        />
      )}

      {lyricModalState &&
        (lyricModalState && lyricModalState.mode === 'edit' && !editingSection ? (
          <div role="alert">
            <p>This section no longer exists.</p>
            <GlobalButton variant="primary" onClick={() => setLyricModalState(null)}>
              Dismiss
            </GlobalButton>
          </div>
        ) : (
          <LyricSectionModal
            key={lyricModalState.mode === 'edit' ? lyricModalState.sectionId : 'new'}
            onClose={() => setLyricModalState(null)}
            onSave={async (formData: LyricsSectionFormData) =>
              lyricModalState.mode === 'create'
                ? await handleSaveNewLyricsSection(formData as LyricsSectionFormData)
                : await handleSaveEditedSection(formData as LyricsSectionFormData)
            }
            sectionDetails={editingSection ?? {}}
            mode={lyricModalState.mode}
          />
        ))}

      {isConfirmingDelete && (
        <ConfirmationModal
          title="Delete section"
          message={`Delete "${sectionToDelete?.title || 'this section'}"? This permanently deletes this section and its linked notes and recordings. This cannot be undone.`}
          confirmLabel="Delete section"
          cancelLabel="Cancel"
          isPending={isDeletingSection}
          onConfirm={() => handleDelete(sectionIdToDelete ?? '')}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </div>
  )
}

export default SongPage
