import { useState } from 'react'

import type { Song, RecordingDetails, NotesDetails, ListQueryResult } from '#globals/types/global-types'

import { MobileLyricsSection } from './components/mobile-lyrics-section/mobile-lyrics-section'
import { MobileRecordingsSecond } from './components/mobile-recordings-sections/mobile-recordings-second'
import { MobileNotesSection } from './components/mobile-notes-section/mobile-notes-section'

import styles from './mobile-song-layout.module.css'

interface MobileSongLayoutProps {
  song: Song
  onMoveDown: (sectionId: string) => void
  onMoveUp: (sectionId: string) => void
  onEdit: (sectionId: string) => void
  onDelete: (sectionId: string) => void
  onAddSection: () => void
  recordingsResult: ListQueryResult<RecordingDetails>
  notesResult: ListQueryResult<NotesDetails>
}

type Tab = 'lyrics' | 'recordings' | 'notes'

export const MobileSongLayout = ({
  song,
  recordingsResult,
  notesResult,
  onMoveDown,
  onMoveUp,
  onEdit,
  onDelete,
  onAddSection
}: MobileSongLayoutProps) => {
  const [activeTab, setActiveTab] = useState<Tab>('lyrics')

  return (
    <div className={styles.mobileSongLayoutContainer}>
      <div role="tablist" aria-label="Song workspace" className={styles.tabList}>
        <button
          role="tab"
          aria-controls="lyrics-tab"
          aria-selected="true"
          className={`${styles.tab} ${activeTab === 'lyrics' ? styles.active : ''}`}
          onClick={() => setActiveTab('lyrics')}
        >
          Lyrics
        </button>

        <button
          role="tab"
          aria-controls="recordings-tab"
          aria-selected="false"
          className={`${styles.tab} ${activeTab === 'recordings' ? styles.active : ''}`}
          onClick={() => setActiveTab('recordings')}
        >
          Recordings
        </button>

        <button
          role="tab"
          aria-controls="notes-tab"
          aria-selected="false"
          className={`${styles.tab} ${activeTab === 'notes' ? styles.active : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          Notes
        </button>
      </div>

      {activeTab === 'lyrics' && (
        <MobileLyricsSection
          song={song}
          onAddSection={onAddSection}
          onDelete={onDelete}
          onEdit={onEdit}
          onMoveUp={(sectionId: string) => onMoveUp(sectionId)}
          onMoveDown={(sectionId: string) => onMoveDown(sectionId)}
        />
      )}
      {activeTab === 'recordings' && <MobileRecordingsSecond recordingsResult={recordingsResult} />}
      {activeTab === 'notes' && <MobileNotesSection notesResult={notesResult} />}
    </div>
  )
}
