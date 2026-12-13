import { useState } from 'react'
import { toast } from 'react-toastify'

import { addRecording, updateRecording, deleteRecording } from '#features/recordings/recording-data.ts'
import type { RecordingFormInput, RecordingDetails, LyricsSection } from '#globals/types/global-types.tsx'

import { GlobalButton } from '#globals/components/global-button/global-button'
import { RecordingModal } from '#pages/song/components/recordings/recording-modal/recording-modal'
import { UpdateRecordingModal } from '#pages/song/components/recordings/update-recording-modal/update-recording-modal'
import { RecordingCard } from '#pages/song/components/recordings/recording-card/recording-card'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal.tsx'

import styles from './recording-container.module.css'

interface RecordingContainerProps {
  songId: string
  sectionId: string | null
  sections: LyricsSection[]
  recordings: RecordingDetails[]
}

type UpdateRecordingDetails = {
  id: string
  name: string
}

type UpdateRecordingFormInput = {
  name: string
}

export const RecordingContainer = ({ songId, sectionId, sections, recordings }: RecordingContainerProps) => {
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

  const openUpdateRecordingModal = async (id: string, name: string) => {
    setUpdateRecordingDetails({ id, name })
    setUpdateRecordingModalIsOpen(true)
  }

  const handleUpdateRecordingDetails = async (formData: UpdateRecordingFormInput) => {
    if (!songId) throw new Error('Song not found')
    if (!updateRecordingDetails?.id) throw new Error('Recording not found')

    await updateRecording(updateRecordingDetails.id, formData)
    setUpdateRecordingModalIsOpen(false)
    setUpdateRecordingDetails(null)
  }

  const requestDeleteRecording = (id: string) => {
    setRecordingIdToDelete(id)
    setIsConfirmingDelete(true)
  }

  const handleDeleteRecording = async (id: string) => {
    if (isDeleting) return

    setIsDeleting(true)

    try {
      if (!songId) throw new Error('Song not found')
      if (!id) throw new Error('Recording not found')

      await deleteRecording(id)
      setRecordingIdToDelete(null)
      setIsConfirmingDelete(false)
    } catch (error) {
      toast.error('Failed to update recording')
      console.error('error deleting recording:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <section className={styles.recordingContainer}>
      <div className={styles.recordingContainerCards}>
        {recordings.length > 0 ? (
          recordings.map(recording => {
            const sectionTitle =
              recording.sectionId === null
                ? 'Entire song'
                : (sections.find(section => section.id === recording.sectionId)?.title ?? 'Section unavailable')

            return (
              <RecordingCard
                key={recording.id}
                recording={recording}
                sectionTitle={sectionTitle}
                handleOnEdit={openUpdateRecordingModal}
                handleOnRemove={requestDeleteRecording}
              />
            )
          })
        ) : (
          <p>No recordings found</p>
        )}
      </div>

      <GlobalButton variant="primary" onClick={() => setRecordingModalIsOpen(true)}>
        Record Idea
      </GlobalButton>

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
          name={updateRecordingDetails?.name || ''}
          sectionId={updateRecordingDetails?.id || null}
          onClose={() => setUpdateRecordingModalIsOpen(false)}
          handleSubmit={event => handleUpdateRecordingDetails(event as UpdateRecordingFormInput)}
        />
      )}

      {isConfirmingDelete && (
        <ConfirmationModal
          title="Delete recording"
          message="Are you sure you want to delete this recording? This will permanently remove it from your song."
          confirmLabel="Delete recording"
          cancelLabel="Cancel"
          isPending={isDeleting}
          onConfirm={() => handleDeleteRecording(recordingIdToDelete ?? '')}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </section>
  )
}
