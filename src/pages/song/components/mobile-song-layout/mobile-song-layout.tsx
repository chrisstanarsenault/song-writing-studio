import { useState } from 'react'

import type { Song, RecordingDetails, NotesDetails, ListQueryResult } from '#globals/types/global-types'

import { LyricContainer } from '#pages/song/components/lyrics/lyric-container/lyric-container'
import { GlobalButton } from '#globals/components/global-button/global-button'
import { RecordingNotesContainer } from '#pages/song/components/recording-notes-container/recording-notes-container'

import styles from './mobile-song-layout.module.css'

interface MobileSongLayoutProps {
  song: Song
  onMoveDown: () => void
  onMoveUp: () => void
  onEdit: () => void
  onDelete: () => void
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
  )
}
