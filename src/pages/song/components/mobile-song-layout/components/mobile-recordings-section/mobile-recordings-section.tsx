import { useState } from 'react'
import { toast } from 'react-toastify'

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
  sectionId: string | null
}

type UpdateRecordingDetails = {
  id: string
  name: string
}

type UpdateRecordingFormInput = {
  name: string
}

export const MobileRecordingsSection = ({
  recordingsResult,
  songSections,
  songId,
  sectionId
}: MobileRecordingsSectionProps) => {
  const [recordingModalIsOpen, setRecordingModalIsOpen] = useState(false)
  const [updateRecordingModalIsOpen, setUpdateRecordingModalIsOpen] = useState(false)
  const [updateRecordingDetails, setUpdateRecordingDetails] = useState<UpdateRecordingDetails | null>(null)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [recordingIdToDelete, setRecordingIdToDelete] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const handleSaveRecording = async (formData: RecordingFormInput) => {
    if (!songId) throw new Error('Song not found')

    await addRecording(formData)
    setRecordingModalIsOpen(false)
  }

  const requestEditRecording = (id: string, name: string) => {
    setUpdateRecordingDetails({ id, name })
    setUpdateRecordingModalIsOpen(true)
  }

  const handleUpdateRecording = async (input: UpdateRecordingFormInput): Promise<void> => {
    if (!updateRecordingDetails) {
      throw new Error('No recording selected')
    }

    await updateRecording(updateRecordingDetails.id, input)

    setUpdateRecordingModalIsOpen(false)
    setUpdateRecordingDetails(null)
  }

  const requestDeleteRecording = (id: string) => {
    setRecordingIdToDelete(id)
    setIsConfirmingDelete(true)
  }

  const handleDeleteRecording = async (): Promise<void> => {
    if (!recordingIdToDelete || isDeleting) return
    setIsDeleting(true)
    try {
      await deleteRecording(recordingIdToDelete)
      setIsConfirmingDelete(false)
      setRecordingIdToDelete(null)
    } catch (error) {
      console.error('Failed to delete recording', error)
      toast.error('Failed to delete recording. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  const filteredRecordings = recordingsResult?.filter(
    recording => sectionId === null || recording.sectionId === sectionId
  )

  return (
    <section className={styles.mobileRecordingsContainer}>
      <GlobalButton onClick={() => setRecordingModalIsOpen(true)}>Record idea</GlobalButton>

      {filteredRecordings && filteredRecordings.length === 0 ? (
        <p>No recordings found</p>
      ) : (
        filteredRecordings?.map(recording => (
          <RecordingCard
            key={recording.id}
            recording={recording}
            sectionTitle={
              recording.sectionId === null
                ? 'Entire song'
                : songSections.find(section => section.id === recording.sectionId)?.title || 'Untitled section'
            }
            handleOnEdit={() => requestEditRecording(recording.id, recording.name)}
            handleOnRemove={() => requestDeleteRecording(recording.id)}
          />
        ))
      )}

      {recordingModalIsOpen && (
        <RecordingModal
          onClose={() => setRecordingModalIsOpen(false)}
          handleSubmit={handleSaveRecording}
          sectionId={sectionId}
          songId={songId}
        />
      )}

      {updateRecordingModalIsOpen && (
        <UpdateRecordingModal
          onClose={() => setUpdateRecordingModalIsOpen(false)}
          handleSubmit={handleUpdateRecording}
          sectionId={sectionId}
          name={updateRecordingDetails?.name ?? ''}
        />
      )}

      {isConfirmingDelete && (
        <ConfirmationModal
          title="Delete Recording"
          message="Are you sure you want to delete this recording?"
          isPending={isDeleting}
          onConfirm={handleDeleteRecording}
          onCancel={() => setIsConfirmingDelete(false)}
          confirmLabel="Delete"
          cancelLabel="Cancel"
        />
      )}
    </section>
  )
}
