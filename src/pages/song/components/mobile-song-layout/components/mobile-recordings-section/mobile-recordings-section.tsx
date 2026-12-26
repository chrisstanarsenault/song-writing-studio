import { useState } from 'react'

import { addRecording, updateRecording, deleteRecording } from '#features/recordings/recording-data.ts'

import type { RecordingDetails, LyricsSection, RecordingFormInput } from '#globals/types/global-types'

import { GlobalButton } from '#globals/components/global-button/global-button'
import { RecordingCard } from '#pages/song/components/recordings/recording-card/recording-card'
import { RecordingModal } from '#pages/song/components/recordings/recording-modal/recording-modal'
import { UpdateRecordingModal } from '#pages/song/components/recordings/update-recording-modal/update-recording-modal'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal.tsx'

import styles from './mobile-recordings-section.module.css'

interface MobileRecordingsSectionProps {
  recordingsResult: RecordingDetails[] | undefined
  songSections: LyricsSection[]
  songId: string
}

type UpdateRecordingDetails = {
  id: string
  name: string
}

type UpdateRecordingFormInput = {
  name: string
}

export const MobileRecordingsSection = ({ recordingsResult, songSections, songId }: MobileRecordingsSectionProps) => {
  const [recordings, setRecordings] = useState<RecordingDetails[] | undefined>(recordingsResult)
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null)
  const [recordingModalIsOpen, setRecordingModalIsOpen] = useState(false)
  const [updateRecordingModalIsOpen, setUpdateRecordingModalIsOpen] = useState(false)
  const [updateRecordingDetails, setUpdateRecordingDetails] = useState<UpdateRecordingDetails | null>(null)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [recordingIdToDelete, setRecordingIdToDelete] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleSectionChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const sectionId = event.target.value

    setSelectedSectionId(sectionId)
    setRecordings(recordingsResult?.filter(recording => recording.sectionId === sectionId))
  }

  const handleSaveRecording = async (formData: RecordingFormInput) => {
    if (!songId) throw new Error('Song not found')

    await addRecording(formData)
    setRecordingModalIsOpen(false)
  }

  return (
    <section className={styles.mobileRecordingsContainer}>
      <section className={styles.mobileRecordingsOptionsContainer}>
        <h3 className={styles.mobileRecordingsOptionsTitle}>Show takes for:</h3>
        <select className={styles.mobileRecordingsOptionsSelect} onChange={handleSectionChange}>
          {songSections.map(section => (
            <option key={section.id} className={styles.mobileRecordingsOptionsOption} value={section.id}>
              {section.title}
            </option>
          ))}
        </select>
      </section>

      <GlobalButton onClick={() => setRecordingModalIsOpen(true)}>Record idea</GlobalButton>

      {recordings && recordings.length === 0 ? (
        <p>No recordings found</p>
      ) : (
        recordingsResult?.map(recording => (
          <RecordingCard
            key={recording.id}
            recording={recording}
            sectionTitle={songSections.find(section => section.id === recording.sectionId)?.title ?? null}
            handleOnEdit={() => setUpdateRecordingModalIsOpen(true)}
            handleOnRemove={() => setIsConfirmingDelete(true)}
          />
        ))
      )}

      {recordingModalIsOpen && (
        <RecordingModal
          onClose={() => setRecordingModalIsOpen(false)}
          handleSubmit={handleSaveRecording}
          sectionId={selectedSectionId}
          songId={songId}
        />
      )}
    </section>
  )
}
