import { useState } from 'react'

import { RecordingContainer } from '#pages/song/components/recordings/recording-container/recording-container'
import { NotesContainer } from '#pages/song/components/notes/notes-container/notes-container'

import type { LyricsSection, RecordingDetails, NotesDetails } from '#globals/types/global-types.tsx'

import styles from './recording-notes-container.module.css'

interface RecordingNotesContainerProps {
  songId: string
  sectionId: string | null
  sections: LyricsSection[]
  recordingsResult: ListQueryResult<RecordingDetails>
  notesResult: ListQueryResult<NotesDetails>
}

export type ListQueryResult<T> =
  | { status: 'success'; items: T[] }
  | { status: 'error' }
  | { status: 'loading' }
  | { status: 'missing-song-id' }
  | undefined

type Tab = 'recordings' | 'notes'

export const RecordingNotesContainer = ({
  songId,
  sectionId,
  sections,
  recordingsResult,
  notesResult
}: RecordingNotesContainerProps) => {
  const [selectedTab, setSelectedTab] = useState<Tab>('recordings')

  const handleTabChange = (tab: Tab) => {
    setSelectedTab(tab)
  }

  return (
    <section className={styles.recordingNotesContainer}>
      <div className={styles.recordingNotesContainerTabs}>
        <button
          className={`${styles.recordingNotesContainerTab} ${selectedTab === 'recordings' ? styles.recordingNotesContainerTabActive : ''}`}
          onClick={() => handleTabChange('recordings')}
        >
          Recordings
        </button>

        <button
          className={`${styles.recordingNotesContainerTab} ${selectedTab === 'notes' ? styles.recordingNotesContainerTabActive : ''}`}
          onClick={() => handleTabChange('notes')}
        >
          Notes
        </button>
      </div>

      {selectedTab === 'recordings' &&
        (recordingsResult === undefined ? (
          <p role="status">Loading recordings...</p>
        ) : recordingsResult.status === 'error' ? (
          <p role="alert">Couldn’t load recordings. Please reload to try again.</p>
        ) : recordingsResult.status === 'success' ? (
          <RecordingContainer
            songId={songId}
            sectionId={sectionId}
            sections={sections}
            recordings={recordingsResult.items.filter(
              recording => sectionId === null || recording.sectionId === sectionId
            )}
          />
        ) : null)}

      {selectedTab === 'notes' &&
        (notesResult === undefined ? (
          <p role="status">Loading notes...</p>
        ) : notesResult.status === 'error' ? (
          <p role="alert">Couldn’t load notes. Please reload to try again.</p>
        ) : notesResult.status === 'success' ? (
          <NotesContainer songId={songId} sectionId={sectionId} sections={sections} notes={notesResult.items} />
        ) : null)}
    </section>
  )
}
