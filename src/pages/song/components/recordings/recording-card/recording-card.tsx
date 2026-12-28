import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'

import type { RecordingDetails } from '#globals/types/global-types'

import { AudioBarPlayer } from '#pages/song/components/recordings/audio-bar-player/audio-bar-player'

import { recordingAudioTable } from '#lib/db'

import styles from './recording-card.module.css'

interface RecordingCardProps {
  recording: RecordingDetails
  sectionTitle: string | null
  handleOnEdit: (id: string, name: string) => void
  handleOnRemove: (id: string) => void
}

export const RecordingCard = ({ recording, sectionTitle, handleOnRemove, handleOnEdit }: RecordingCardProps) => {
  const [currentDuration, setCurrentDuration] = useState(0)

  const remainingSeconds = Math.max(0, recording.durationSeconds - currentDuration)

  const formatDuration = () => {
    if (!recording.durationSeconds) return '0:00'

    const totalSeconds = Math.floor(remainingSeconds)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const recordingAudioResult = useLiveQuery(async () => {
    try {
      const recordingAudio = await recordingAudioTable.get(recording.id)

      return {
        status: 'success' as const,
        recordingAudio: recordingAudio ?? null
      }
    } catch (error) {
      console.error('Failed to load recording audio:', error)

      return {
        status: 'error' as const
      }
    }
  }, [recording.id])

  const formatDate = () => {
    const date = new Date(recording.createdAt)
    const today = new Date()

    const isToday =
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()

    if (isToday) {
      return 'Recorded today'
    }

    return `Recorded ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
  }

  return (
    <div className={styles.recordingCard}>
      <div className={styles.recordingCardHeader}>
        <h2 className={styles.recordingCardTitle}>{recording.name}</h2>
        <p className={styles.recordingCardDuration}>{formatDuration()}</p>
      </div>

      <div className={styles.recordingCardDetailsSection}>
        <p className={styles.recordingCardDetailsSectionItem}>
          {sectionTitle} | {formatDate()}
        </p>
      </div>

      {recordingAudioResult === undefined ? (
        <p role="status">Loading audio...</p>
      ) : recordingAudioResult.status === 'error' ? (
        <p role="alert">Couldn’t load this recording’s audio.</p>
      ) : !recordingAudioResult.recordingAudio?.audioBlob ? (
        <p role="alert">Audio is missing for this recording.</p>
      ) : (
        <AudioBarPlayer
          audioBlob={recordingAudioResult.recordingAudio.audioBlob}
          handleOnDurationChange={setCurrentDuration}
        />
      )}
      <div className={styles.recordingActions}>
        <button type="button" onClick={() => handleOnEdit(recording.id, recording.name)}>
          Rename
        </button>
        <button type="button" onClick={() => handleOnRemove(recording.id)}>
          Delete
        </button>
      </div>
    </div>
  )
}
