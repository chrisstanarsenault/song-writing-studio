import { useState } from 'react'

import type { Song, RecordingDetails, NotesDetails, ListQueryResult } from '#globals/types/global-types'

import { LyricContainer } from '#pages/song/components/lyrics/lyric-container/lyric-container'
import { GlobalButton } from '#globals/components/global-button/global-button'
import { RecordingNotesContainer } from '#pages/song/components/recording-notes-container/recording-notes-container'

import styles from './desktop-song-layout.module.css'

interface DesktopSongLayoutProps {
  song: Song
  onMoveDown: (sectionId: string) => void
  onMoveUp: (sectionId: string) => void
  onEdit: (sectionId: string) => void
  onDelete: (sectionId: string) => void
  onAddSection: () => void
  recordingsResult: ListQueryResult<RecordingDetails>
  notesResult: ListQueryResult<NotesDetails>
}

export const DesktopSongLayout = ({
  song,
  recordingsResult,
  notesResult,
  onMoveDown,
  onMoveUp,
  onEdit,
  onDelete,
  onAddSection
}: DesktopSongLayoutProps) => {
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null)

  const handleSelectSection = (id: string) => {
    if (selectedSectionId === id) {
      setSelectedSectionId(null)
    } else {
      setSelectedSectionId(id)
    }
  }

  return (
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
              onMoveDown={() => onMoveDown(section.id)}
              onMoveUp={() => onMoveUp(section.id)}
              onEdit={() => onEdit(section.id)}
              onDelete={() => onDelete(section.id)}
            />
          ))}

          <GlobalButton variant="primary" onClick={onAddSection}>
            Add another section
          </GlobalButton>
        </section>

        <RecordingNotesContainer
          songId={song.id}
          sectionId={song.sections.some(section => section.id === selectedSectionId) ? selectedSectionId : null}
          sections={song.sections ?? []}
          recordingsResult={recordingsResult}
          notesResult={notesResult}
        />
      </section>
    </section>
  )
}
