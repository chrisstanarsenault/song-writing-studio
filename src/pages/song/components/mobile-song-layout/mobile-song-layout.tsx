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
  return <div>MobileSongLayout</div>
}
